#!/usr/bin/env bash
# ==============================================================================
# Sound OS v22 - Guided Setup Wizard (Next -> Next -> Install)
# Team: Black Kernal
# Supports: Graphical Wizard (zenity) with automatic Terminal fallback
# ==============================================================================
set -euo pipefail

APP_NAME="Sound OS v22"
INSTALL_DIR="${HOME}/.local/share/sound_os"
VENV_DIR="${INSTALL_DIR}/venv"
MODE="full"
ENABLE_AUTOSTART="yes"

# Detect GUI dialog tool (zenity) or fallback to CLI
HAS_ZENITY=false
if command -v zenity >/dev/null 2>&1 && [[ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]]; then
  HAS_ZENITY=true
fi

ui_info() {
  local title="$1" msg="$2"
  if $HAS_ZENITY; then
    zenity --info --title="$title" --text="$msg" --ok-label="التالي (Next)" --width=460
  else
    echo -e "\n=== $title ===\n$msg"
    read -r -p "اضغط Enter للمتابعة (Next)..." _
  fi
}

ui_confirm() {
  local title="$1" msg="$2"
  if $HAS_ZENITY; then
    zenity --question --title="$title" --text="$msg" \
      --ok-label="موافق، ابدأ التثبيت (Install)" \
      --cancel-label="إلغاء (Cancel)" --width=480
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

run_installation() {
  local missing_pkgs="$1"
  {
    echo "10"; echo "# جاري التحقق من بيئة النظام والحزم..."
    if [[ -n "$missing_pkgs" ]]; then
      echo "25"; echo "# جاري تثبيت اللغات والمكتبات الناقصة ($missing_pkgs)..."
      install_system_pkgs "$missing_pkgs"
    fi

    echo "45"; echo "# جاري إنشاء البيئة المعزولة Python venv في $VENV_DIR..."
    mkdir -p "$INSTALL_DIR"
    python3 -m venv "$VENV_DIR"
    "${VENV_DIR}/bin/pip" install --upgrade pip wheel >/dev/null

    echo "65"; echo "# جاري تثبيت مكتبات الذكاء الاصطناعي والصوت..."
    if [[ -f "./requirements.txt" ]]; then
      "${VENV_DIR}/bin/pip" install -r ./requirements.txt >/dev/null
    else
      "${VENV_DIR}/bin/pip" install openai-whisper numpy scipy sounddevice piper-tts >/dev/null
    fi

    echo "80"; echo "# جاري تجهيز حزم الصوت العربي (setup_voice.sh)..."
    if [[ -x "./setup_voice.sh" ]]; then
      ./setup_voice.sh --mode "$MODE" >/dev/null
    fi

    echo "92"; echo "# جاري إعداد الإقلاع التلقائي..."
    if [[ "$ENABLE_AUTOSTART" == "yes" && -x "./install_autostart.sh" ]]; then
      ./install_autostart.sh --boot >/dev/null
    fi

    echo "100"; echo "# اكتمل تثبيت Sound OS v22 بنجاح!"
  } | if $HAS_ZENITY; then
    zenity --progress --title="جاري تثبيت $APP_NAME" --text="بدء التثبيت..." --percentage=0 --auto-close --width=480
  else
    while IFS= read -r line; do echo "$line"; done
  fi
}

# --- Step 1: Welcome ---
ui_info "معالج تثبيت $APP_NAME" \
  "مرحباً بك في معالج تثبيت Sound OS v22 من فريق Black Kernal.\n\nسيقوم هذا المعالج بفحص جهازك، تثبيت المتطلبات الناقصة بعد موافقتك، وإعداد المساعد الصوتي للعمل مباشرة."

# --- Step 2: Mode & Autostart ---
ui_choose_mode
ui_choose_autostart

# --- Step 3: Dependency Scan & User Approval ---
MISSING=$(detect_missing_system_pkgs)
DEP_MSG="الحزم الأساسية جاهزة، وسيتم إنشاء بيئة Python وتثبيت مكتبات Sound OS."
if [[ -n "$MISSING" ]]; then
  DEP_MSG="تم رصد متطلبات ناقصة على جهازك:\n• $MISSING\n\nسيتم تنزيلها وتثبيتها تلقائياً مع مكتبات Python وWhisper وPiper.\nهل توافق على البدء؟"
fi

if ! ui_confirm "موافقة التثبيت - $APP_NAME" "$DEP_MSG"; then
  ui_info "تم الإلغاء" "تم إلغاء التثبيت بناءً على طلبك."
  exit 0
fi

# --- Step 4: Execute Installation ---
run_installation "$MISSING"

# --- Step 5: Finish ---
ui_info "اكتمل التثبيت" \
  "تم تثبيت $APP_NAME (وضع: $MODE) بنجاح!\nيمكنك الآن إعادة تشغيل الجهاز أو قول «ساوند» للبدء."