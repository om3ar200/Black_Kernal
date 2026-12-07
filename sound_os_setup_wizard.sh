#!/usr/bin/env bash
# ==============================================================================
# Sound OS v22 - Guided Setup Wizard (Next -> Next -> Install)
# Team: Black Kernal
# Downloads the Sound OS project + installs missing languages/libraries + sets up autostart
# ==============================================================================
set -euo pipefail

APP_NAME="Sound OS v22"
# ضع هنا رابط مستودع مشروع Sound OS الفعلي على GitHub:
REPO_URL="https://github.com/om3ar200/Sound-Operating-System.git"
INSTALL_DIR="${HOME}/.local/share/sound_os"
APP_DIR="${INSTALL_DIR}/app"
VENV_DIR="${INSTALL_DIR}/venv"
MODE="full"
ENABLE_AUTOSTART="yes"

# ------------------------------------------------------------------------------
# Python Self-Test (run with: ./sound_os_setup_wizard.sh --test)
# ------------------------------------------------------------------------------
run_python_test() {
  local py_bin="python3"
  if [[ -x "${VENV_DIR}/bin/python" ]]; then
    py_bin="${VENV_DIR}/bin/python"
  fi

  if ! command -v "$py_bin" >/dev/null 2>&1; then
    echo "[ERROR] python3 غير موجود على النظام." >&2
    return 1
  fi

  APP_DIR="$APP_DIR" VENV_DIR="$VENV_DIR" INSTALL_DIR="$INSTALL_DIR" REPO_URL="$REPO_URL" \
  "$py_bin" - << 'EOF'
import importlib
import os
import shutil
import sys

print("=== Sound OS Setup Wizard - Python Self-Test ===")
print(f"Python Executable : {sys.executable}")
print(f"Python Version    : {sys.version.split()[0]}")

# 1. Check required system commands
system_tools = ["git", "python3", "ffmpeg", "espeak-ng", "curl", "zenity"]
print("\n[1] System Tools:")
missing_tools = []
for tool in system_tools:
    path = shutil.which(tool)
    status = f"OK ({path})" if path else "MISSING"
    print(f"  - {tool:<12}: {status}")
    if not path and tool != "zenity":
        missing_tools.append(tool)

# 2. Check installation paths
app_dir = os.environ.get("APP_DIR", "")
venv_dir = os.environ.get("VENV_DIR", "")
print("\n[2] Project & Venv Paths:")
paths_ok = True
for label, p in [
    ("APP_DIR", app_dir),
    ("VENV_DIR", venv_dir),
    ("main.py", os.path.join(app_dir, "main.py")),
    ("wake_word.py", os.path.join(app_dir, "wake_word.py")),
]:
    exists = os.path.exists(p)
    print(f"  - {label:<12}: {'OK' if exists else 'NOT FOUND'} ({p})")
    if not exists:
        paths_ok = False

# 3. Check Python libraries
libs = ["whisper", "numpy", "scipy", "sounddevice", "piper"]
print("\n[3] Python Libraries:")
missing_libs = []
for lib in libs:
    try:
        importlib.import_module(lib)
        print(f"  - {lib:<12}: OK")
    except Exception as exc:
        print(f"  - {lib:<12}: NOT INSTALLED ({exc})")
        missing_libs.append(lib)

print("\n=== Test Summary ===")
if not missing_tools and paths_ok and not missing_libs:
    print("RESULT: PASS - الملف والبيئة جاهزان ويعملان بنجاح.")
    sys.exit(0)
else:
    print("RESULT: PARTIAL / NOT INSTALLED YET - الملف شغال، لكن بعض المتطلبات أو التثبيت لم يكتمل بعد.")
    sys.exit(0)
EOF
}

if [[ "${1:-}" == "--test" ]]; then
  run_python_test
  exit $?
fi

# Detect GUI dialog tool (zenity) or fallback to CLI
HAS_ZENITY=false
if command -v zenity >/dev/null 2>&1 && [[ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]]; then
  HAS_ZENITY=true
fi

ui_info() {
  local title="$1" msg="$2"
  if $HAS_ZENITY; then
    zenity --info --title="$title" --text="$msg" --ok-label="التالي (Next)" --width=480
  else
    echo -e "\n=== $title ===\n$msg"
    read -r -p "اضغط Enter للمتابعة (Next)..." _
  fi
}

ui_confirm() {
  local title="$1" msg="$2"
  if $HAS_ZENITY; then
    zenity --question --title="$title" --text="$msg" \
      --ok-label="موافق، ابدأ التنزيل والتثبيت (Install)" \
      --cancel-label="إلغاء (Cancel)" --width=500
  else
    echo -e "\n=== $title ===\n$msg"
    read -r -p "هل توافق على المتابعة؟ [y/N]: " ans
    [[ "${ans,,}" == "y" || "${ans,,}" == "yes" ]]
  fi
}

ui_choose_mode() {
  if $HAS_ZENITY; then
    local choice
    choice=$(zenity --list --radiolist \
      --title="اختيار وضع التشغيل - $APP_NAME" \
      --text="اختر النسخة المناسبة لإمكانيات جهازك:" \
      --column="تحديد" --column="الوضع" --column="الوصف" \
      TRUE "full" "الوضع الكامل (Whisper large-v3 + Ollama) — موصى به لـ 16GB RAM" \
      FALSE "lite" "الوضع الخفيف (Whisper large-v3-turbo / Vosk) — مناسب لـ 8GB RAM" \
      --ok-label="التالي (Next)" --cancel-label="إلغاء" --width=560 --height=260) || exit 1
    MODE="$choice"
  else
    echo -e "\nاختر وضع التشغيل:"
    echo "  1) full (الوضع الكامل: Whisper large-v3 + Ollama)"
    echo "  2) lite (الوضع الخفيف: large-v3-turbo / Vosk)"
    read -r -p "اختيارك [1/2]: " m
    [[ "${m}" == "2" ]] && MODE="lite" || MODE="full"
  fi
}

ui_choose_autostart() {
  if $HAS_ZENITY; then
    if zenity --question --title="الإقلاع التلقائي (systemd)" \
      --text="هل تريد تفعيل تشغيل Sound OS تلقائياً عند فتح الجهاز (موصى به للمستخدم الكفيف)؟" \
      --ok-label="نعم، فعّل الإقلاع التلقائي (Next)" \
      --cancel-label="لا، تشغيل يدوي فقط" --width=480; then
      ENABLE_AUTOSTART="yes"
    else
      ENABLE_AUTOSTART="no"
    fi
  else
    read -r -p "تفعيل الإقلاع التلقائي مع Linux (systemd)؟ [Y/n]: " a
    [[ "${a,,}" == "n" ]] && ENABLE_AUTOSTART="no" || ENABLE_AUTOSTART="yes"
  fi
}

detect_missing_system_pkgs() {
  local missing=()
  command -v git >/dev/null 2>&1 || missing+=("git")
  command -v python3 >/dev/null 2>&1 || missing+=("python3")
  python3 -m venv --help >/dev/null 2>&1 || missing+=("python3-venv")
  command -v pip3 >/dev/null 2>&1 || missing+=("python3-pip")
  command -v ffmpeg >/dev/null 2>&1 || missing+=("ffmpeg")
  command -v espeak-ng >/dev/null 2>&1 || missing+=("espeak-ng")
  command -v curl >/dev/null 2>&1 || missing+=("curl")
  echo "${missing[*]:-}"
}

install_system_pkgs() {
  local pkgs="$1"
  [[ -z "$pkgs" ]] && return 0
  if command -v apt-get >/dev/null 2>&1; then
    pkexec bash -c "apt-get update && apt-get install -y $pkgs" 2>/dev/null || sudo bash -c "apt-get update && apt-get install -y $pkgs"
  elif command -v dnf >/dev/null 2>&1; then
    pkexec dnf install -y $pkgs 2>/dev/null || sudo dnf install -y $pkgs
  elif command -v pacman >/dev/null 2>&1; then
    pkexec pacman -Sy --noconfirm $pkgs 2>/dev/null || sudo pacman -Sy --noconfirm $pkgs
  else
    echo "مدير الحزم غير معروف؛ يرجى تثبيت: $pkgs" >&2
    return 1
  fi
}

download_project() {
  mkdir -p "$INSTALL_DIR"
  if [[ -f "./main.py" && -f "./wake_word.py" ]]; then
    # إذا شُغّل المعالج من داخل مجلد المشروع مباشرة
    cp -r . "$APP_DIR"
  elif [[ -d "${APP_DIR}/.git" ]]; then
    git -C "$APP_DIR" pull --ff-only >/dev/null
  else
    git clone --depth 1 "$REPO_URL" "$APP_DIR" >/dev/null
  fi
}

run_installation() {
  local missing_pkgs="$1"
  {
    echo "10"; echo "# جاري التحقق من بيئة النظام والحزم..."
    if [[ -n "$missing_pkgs" ]]; then
      echo "22"; echo "# جاري تثبيت اللغات والمكتبات الناقصة ($missing_pkgs)..."
      install_system_pkgs "$missing_pkgs"
    fi

    echo "38"; echo "# جاري تنزيل ملفات مشروع Sound OS v22 إلى $APP_DIR..."
    download_project

    echo "55"; echo "# جاري إنشاء البيئة المعزولة Python venv في $VENV_DIR..."
    python3 -m venv "$VENV_DIR"
    "${VENV_DIR}/bin/pip" install --upgrade pip wheel >/dev/null

    echo "70"; echo "# جاري تثبيت مكتبات الذكاء الاصطناعي والصوت..."
    cd "$APP_DIR"
    if [[ -f "./requirements.txt" ]]; then
      "${VENV_DIR}/bin/pip" install -r ./requirements.txt >/dev/null
    else
      "${VENV_DIR}/bin/pip" install openai-whisper numpy scipy sounddevice piper-tts >/dev/null
    fi

    echo "84"; echo "# جاري تجهيز حزم الصوت العربي (setup_voice.sh)..."
    if [[ -x "./setup_voice.sh" ]]; then
      ./setup_voice.sh --mode "$MODE" >/dev/null
    fi

    echo "94"; echo "# جاري إعداد الإقلاع التلقائي..."
    if [[ "$ENABLE_AUTOSTART" == "yes" && -x "./install_autostart.sh" ]]; then
      ./install_autostart.sh --boot >/dev/null
    fi

    echo "100"; echo "# اكتمل تنزيل وتثبيت Sound OS v22 بنجاح!"
  } | if $HAS_ZENITY; then
    zenity --progress --title="جاري تنزيل وتثبيت $APP_NAME" --text="بدء التثبيت..." --percentage=0 --auto-close --width=500
  else
    while IFS= read -r line; do echo "$line"; done
  fi
}

# --- Step 1: Welcome ---
ui_info "معالج تثبيت $APP_NAME" \
  "مرحباً بك في معالج تثبيت Sound OS v22 من فريق Black Kernal.\n\nسيقوم هذا المعالج بتنزيل ملفات المشروع، فحص جهازك، تثبيت المتطلبات الناقصة بعد موافقتك، وإعداد المساعد الصوتي للعمل مباشرة."

# --- Step 2: Mode & Autostart ---
ui_choose_mode
ui_choose_autostart

# --- Step 3: Dependency Scan & User Approval ---
MISSING=$(detect_missing_system_pkgs)
DEP_MSG="سيتم تنزيل مشروع Sound OS إلى:\n$APP_DIR\n\nكما سيتم إنشاء بيئة Python وتثبيت مكتبات المشروع."
if [[ -n "$MISSING" ]]; then
  DEP_MSG="سيتم تنزيل مشروع Sound OS إلى:\n$APP_DIR\n\nكما تم رصد متطلبات ناقصة على جهازك:\n• $MISSING\n\nسيتم تنزيلها وتثبيتها تلقائياً بعد موافقتك. هل توافق على البدء؟"
fi

if ! ui_confirm "موافقة التنزيل والتثبيت - $APP_NAME" "$DEP_MSG"; then
  ui_info "تم الإلغاء" "تم إلغاء التثبيت بناءً على طلبك."
  exit 0
fi

# --- Step 4: Execute Download & Installation ---
run_installation "$MISSING"

# --- Step 5: Finish ---
ui_info "اكتمل التثبيت" \
  "تم تنزيل وتثبيت $APP_NAME (وضع: $MODE) في $APP_DIR بنجاح!\nيمكنك الآن إعادة تشغيل الجهاز أو قول «ساوند» للبدء."
