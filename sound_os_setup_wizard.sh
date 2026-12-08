#!/usr/bin/env bash
# ==============================================================================
# Sound OS v22 - Guided Setup Wizard (Ask Permission -> Download -> Install)
# Team: Black Kernal
# ==============================================================================
set -euo pipefail

APP_NAME="Sound OS v22"
REPO_URL="https://github.com/om3ar200/Sound-Operating-System.git"
INSTALL_DIR="${HOME}/.local/share/sound_os"
APP_DIR="${INSTALL_DIR}/app"
VENV_DIR="${INSTALL_DIR}/venv"
MODE="full"
ENABLE_AUTOSTART="no"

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

system_tools = ["git", "python3", "ffmpeg", "espeak-ng", "curl", "zstd", "brightnessctl", "zenity"]
print("\n[1] System Tools:")
missing_tools = []
for tool in system_tools:
    path = shutil.which(tool)
    status = f"OK ({path})" if path else "MISSING"
    print(f" - {tool:<14}: {status}")
    if not path and tool not in ("zenity", "brightnessctl"):
        missing_tools.append(tool)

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
    print(f" - {label:<14}: {'OK' if exists else 'NOT FOUND'} ({p})")
    if not exists:
        paths_ok = False

libs = ["faster_whisper", "speech_recognition", "pyaudio", "numpy", "piper"]
print("\n[3] Python Libraries:")
missing_libs = []
for lib in libs:
    try:
        importlib.import_module(lib)
        print(f" - {lib:<18}: OK")
    except Exception as exc:
        print(f" - {lib:<18}: NOT INSTALLED ({exc})")
        missing_libs.append(lib)

print("\n=== Test Summary ===")
if not missing_tools and paths_ok and not missing_libs:
    print("RESULT: PASS - جميع الأدوات والمكتبات جاهزة للعمل.")
else:
    print("RESULT: PARTIAL / NOT INSTALLED YET - توجد أدوات أو مكتبات غير مثبتة بعد.")
EOF
}

if [[ "${1:-}" == "--test" ]]; then
  run_python_test
  exit $?
fi

# ------------------------------------------------------------------------------
# UI Helpers (Zenity GUI with CLI fallback)
# ------------------------------------------------------------------------------
HAS_ZENITY=false
if command -v zenity >/dev/null 2>&1 && [[ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]]; then
  HAS_ZENITY=true
fi

ui_info() {
  local title="$1" msg="$2"
  if $HAS_ZENITY; then
    zenity --info --title="$title" --text="$msg" --ok-label="موافق (OK)" --width=500
  else
    echo -e "\n=== $title ===\n$msg"
    read -r -p "اضغط Enter للمتابعة..." _
  fi
}

ui_confirm() {
  local title="$1" msg="$2"
  local ok_label="${3:-نعم، أوافق (Yes)}"
  local cancel_label="${4:-تخطي / إلغاء (No)}"
  if $HAS_ZENITY; then
    zenity --question --title="$title" --text="$msg" \
      --ok-label="$ok_label" --cancel-label="$cancel_label" --width=540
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
      --title="اختيار وضع التثبيت - $APP_NAME" \
      --text="اختر وضع التشغيل المناسب لجهازك:" \
      --column="اختيار" --column="الوضع" --column="الوصف" \
      TRUE "full" "الوضع الكامل (Whisper large-v3 + Ollama) - مناسب لـ 16GB RAM فأكثر" \
      FALSE "lite" "الوضع الخفيف (نموذج أخف) - مناسب لـ 8GB RAM" \
      --ok-label="التالي" --cancel-label="إلغاء" --width=580 --height=260) || exit 1
    MODE="$choice"
  else
    echo -e "\nاختر وضع التثبيت:"
    echo "  1) full (الوضع الكامل: Whisper large-v3 + Ollama)"
    echo "  2) lite (الوضع الخفيف)"
    read -r -p "[1/2] الاختيار [1]: " m
    [[ "${m}" == "2" ]] && MODE="lite" || MODE="full"
  fi
}

# ------------------------------------------------------------------------------
# Dependency Detection & Installation
# ------------------------------------------------------------------------------
detect_missing_system_pkgs() {
  local missing=()
  command -v git >/dev/null 2>&1 || missing+=("git")
  command -v python3 >/dev/null 2>&1 || missing+=("python3")
  python3 -m venv --help >/dev/null 2>&1 || missing+=("python3-venv")
  command -v pip3 >/dev/null 2>&1 || missing+=("python3-pip")
  command -v ffmpeg >/dev/null 2>&1 || missing+=("ffmpeg")
  command -v espeak-ng >/dev/null 2>&1 || missing+=("espeak-ng")
  command -v curl >/dev/null 2>&1 || missing+=("curl")
  command -v zstd >/dev/null 2>&1 || missing+=("zstd")
  command -v brightnessctl >/dev/null 2>&1 || missing+=("brightnessctl")

  if command -v dpkg >/dev/null 2>&1; then
    dpkg -s portaudio19-dev >/dev/null 2>&1 || missing+=("portaudio19-dev")
    dpkg -s python3-dev >/dev/null 2>&1 || missing+=("python3-dev")
  fi
  echo "${missing[*]:-}"
}

install_system_pkgs() {
  local pkgs="$1"
  [[ -z "$pkgs" ]] && return 0
  echo "⏳ جاري تثبيت حزم النظام: $pkgs"
  if command -v apt-get >/dev/null 2>&1; then
    if $HAS_ZENITY && command -v pkexec >/dev/null 2>&1; then
      pkexec bash -c "apt-get update && apt-get install -y $pkgs" || sudo bash -c "apt-get update && apt-get install -y $pkgs"
    else
      sudo bash -c "apt-get update && apt-get install -y $pkgs"
    fi
  elif command -v dnf >/dev/null 2>&1; then
    if $HAS_ZENITY && command -v pkexec >/dev/null 2>&1; then
      pkexec dnf install -y $pkgs || sudo dnf install -y $pkgs
    else
      sudo dnf install -y $pkgs
    fi
  elif command -v pacman >/dev/null 2>&1; then
    if $HAS_ZENITY && command -v pkexec >/dev/null 2>&1; then
      pkexec pacman -Sy --noconfirm $pkgs || sudo pacman -Sy --noconfirm $pkgs
    else
      sudo pacman -Sy --noconfirm $pkgs
    fi
  else
    echo "❌ تعذر تحديد مدير الحزم. ثبّت هذه الحزم يدوياً: $pkgs" >&2
    return 1
  fi
}

download_project() {
  mkdir -p "$INSTALL_DIR"
  if [[ -f "./main.py" && -f "./wake_word.py" ]]; then
    echo "📁 نسخ ملفات المشروع الحالية إلى $APP_DIR..."
    mkdir -p "$APP_DIR"
    cp -r . "$APP_DIR"
  elif [[ -d "${APP_DIR}/.git" ]]; then
    echo "🔄 تحديث المشروع الموجود في $APP_DIR..."
    git -C "$APP_DIR" pull --ff-only
  else
    echo "⬇️ تنزيل المشروع من $REPO_URL إلى $APP_DIR..."
    git clone --depth 1 "$REPO_URL" "$APP_DIR"
  fi
}

install_python_requirements() {
  echo "🐍 إنشاء البيئة الافتراضية في $VENV_DIR..."
  python3 -m venv "$VENV_DIR"
  "${VENV_DIR}/bin/pip" install --upgrade pip wheel

  cd "$APP_DIR"
  if [[ -f "./requirements.txt" ]]; then
    echo "📦 تثبيت المكتبات من requirements.txt..."
    "${VENV_DIR}/bin/pip" install -r ./requirements.txt
  else
    echo "📦 تثبيت مكتبات بايثون الأساسية..."
    "${VENV_DIR}/bin/pip" install faster-whisper SpeechRecognition pyaudio numpy piper-tts
  fi
}

# ------------------------------------------------------------------------------
# Step-by-Step Guided Flow (Permission before every download/install action)
# ------------------------------------------------------------------------------

# 1) الترحيب والاستئذان العام لبدء المعالج
if ! ui_confirm "معالج التثبيت - $APP_NAME" \
  "مرحباً بك في معالج تثبيت $APP_NAME (فريق Black Kernal).\n\nلن يتم تنزيل أو تثبيت أي ملفات إلا بعد أخذ إذنك في كل خطوة.\nالمسار المقترح للتثبيت:\n$APP_DIR\n\nهل تريد المتابعة؟" \
  "بدء الإعداد" "إلغاء"; then
  ui_info "تم الإلغاء" "تم إلغاء التثبيت بناءً على طلبك."
  exit 0
fi

ui_choose_mode

# 2) إذن تثبيت حزم النظام الناقصة
MISSING=$(detect_missing_system_pkgs)
if [[ -n "$MISSING" ]]; then
  if ui_confirm "1/5 - إذن تثبيت حزم النظام" \
    "يحتاج النظام إلى تثبيت حزم لينكس التالية:\n• $MISSING\n\nهل تسمح بتنزيلها وتثبيتها الآن (يتطلب صلاحيات sudo)؟" \
    "نعم، ثبّت الحزم" "تخطي"; then
    install_system_pkgs "$MISSING"
  else
    ui_info "تنبيه" "تم تخطي تثبيت حزم النظام. قد تتوقف بعض الميزات إذا كانت الحزم غير موجودة."
  fi
fi

# 3) إذن تنزيل ملفات المشروع
if ui_confirm "2/5 - إذن تنزيل المشروع" \
  "هل تسمح بتنزيل ملفات المشروع من:\n$REPO_URL\nإلى المجلد:\n$APP_DIR ؟" \
  "نعم، نزّل المشروع" "إلغاء التثبيت"; then
  download_project
else
  ui_info "تم الإلغاء" "لا يمكن المتابعة بدون ملفات المشروع."
  exit 0
fi

# 4) إذن تثبيت مكتبات بايثون (requirements)
if ui_confirm "3/5 - إذن تنزيل وتثبيت مكتبات بايثون" \
  "سيتم إنشاء بيئة بايثون افتراضية في:\n$VENV_DIR\n\nوتنزيل المكتبات المطلوبة:\n• faster-whisper\n• SpeechRecognition\n• pyaudio\n• numpy\n• piper-tts\n\nهل تسمح بتنزيلها وتثبيتها الآن؟" \
  "نعم، ثبّت المكتبات" "تخطي"; then
  install_python_requirements
else
  ui_info "تنبيه" "تم تخطي تثبيت مكتبات بايثون."
fi

# 5) إذن تنزيل نموذج الصوت العربي (Piper Voice)
if [[ -x "${APP_DIR}/setup_voice.sh" ]]; then
  if ui_confirm "4/5 - إذن تنزيل الصوت العربي (TTS)" \
    "هل تسمح بتنزيل نموذج الصوت العربي (ar_JO-kareem-medium) وتجربة النطق عبر setup_voice.sh؟" \
    "نعم، نزّل الصوت" "تخطي"; then
    (cd "$APP_DIR" && bash ./setup_voice.sh)
  fi
fi

# 6) إذن تثبيت/تشغيل Ollama ونموذج الذكاء الاصطناعي
if ! command -v ollama >/dev/null 2>&1; then
  if ui_confirm "5/5 - إذن تنزيل Ollama والنموذج اللغوي" \
    "أداة Ollama غير مثبتة على جهازك.\nهل تسمح بتنزيل وتثبيت Ollama وتحميل نموذج qwen2.5:3b؟" \
    "نعم، ثبّت Ollama" "تخطي"; then
    curl -fsSL https://ollama.com/install.sh | sh
    ollama serve >/dev/null 2>&1 &
    sleep 3
    ollama pull qwen2.5:3b
  fi
fi

# 7) إذن تفعيل التشغيل التلقائي
if [[ -x "${APP_DIR}/install_autostart.sh" ]]; then
  if ui_confirm "التشغيل التلقائي (systemd)" \
    "هل تريد تفعيل تشغيل Sound OS تلقائياً عند بدء تشغيل النظام؟" \
    "نعم، فعّل التشغيل التلقائي" "لا، سأشغله يدوياً"; then
    ENABLE_AUTOSTART="yes"
    (cd "$APP_DIR" && bash ./install_autostart.sh --boot)
  fi
fi

# النهاية
ui_info "اكتمل الإعداد" \
  "تم إعداد $APP_NAME (الوضع: $MODE) في:\n$APP_DIR\n\nيمكنك تشغيل المساعد في أي وقت بالأمر:\n${APP_DIR}/run_main.sh\nأو الواجهة الرسومية:\n${APP_DIR}/gui.sh"
