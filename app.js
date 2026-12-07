const DAVE_STATES = {
      happy: {
        title: "سعيد (نجاح التنفيذ)",
        badgeClass: "bg-[#10B981]/15 text-[#10B981]",
        bubble: "«تم إنشاء مجلد المحاضرات بنجاح! — رنّة Excellent»",
        meta: "robot_signal.py → HAPPY_HEARTS"
      },
      listening: {
        title: "يستمع للأمر الصوتي",
        badgeClass: "bg-[#0891B2]/15 text-[#0891B2]",
        bubble: "«أنا سامعك... تفضل بقول الأمر بعد رنّة Start»",
        meta: "robot_signal.py → LISTENING_WAVE"
      },
      thinking: {
        title: "يعالج الأمر بالذكاء الاصطناعي",
        badgeClass: "bg-amber-500/15 text-amber-700",
        bubble: "«جاري تحليل كلامك عبر Whisper وOllama...»",
        meta: "robot_signal.py → THINKING_DOTS"
      },
      sad: {
        title: "أمر مرفوض (حماية الأمان)",
        badgeClass: "bg-rose-500/15 text-rose-700",
        bubble: "«عذراً، هذا الأمر غير مسموح به في allowlist — رنّة Cancel»",
        meta: "robot_signal.py → SAD_REJECTED"
      }
    };

    const FEATURES = [
      { cat: "voice", title: "كلمة التنبيه والبصمة الصوتية", file: "wake_word.py", cmd: "«ساوند» · «جديد» · «إعادة من الأول»", desc: "تدريب 20–30 عينة متنوعة يحقق كشفاً في 0.04 ثانية عبر run_enroll_new_by_voice()." },
      { cat: "voice", title: "تنقية الإشارة واختبار A/B", file: "final_code.py --ab", cmd: "Kaiser-sinc (-27 dB → -72 dB)", desc: "إعادة أخذ العينات بدقة وإزالة الضوضاء التكيفية فقط عند وجود ضجيج بالغرفة." },
      { cat: "ai", title: "التعرف المصري وفهم النية", file: "main.py (Whisper + Ollama)", cmd: "«يعمل» ← «اعمل» · «هلوان» ← «حلوان»", desc: "قاموس تصحيح تلقائي للهجة المصرية مع Whisper large-v3 وتحويل النية عبر Ollama." },
      { cat: "ai", title: "إدارة الملفات وصمام الأمان", file: "main.py (validator)", cmd: "«اعمل مجلد محاضرات» · «اقفل الشاشة»", desc: "قائمة سماح allowlist بحد 3 أوامر، سطوع بحد أدنى 5%، وقفل @DEFAULT_AUDIO_SOURCE@." },
      { cat: "mic", title: "معايرة المايك وأوضاع الأماكن", file: "mic_control.py · mic_modes.py", cmd: "«حساسية» · «up» · «down»", desc: "فحص 4 ثوانٍ ومعايرة 20%–50% وتعديل 5% وأوضاع البيت والجامعة والمترو." },
      { cat: "gui", title: "النطق السريع وواجهة ديف", file: "speak.py · gui.py · robot_signal.py", cmd: "«واجهة» · «الراوي»", desc: "نطق فوري عبر Piper مخزن في ~/.cache/sound_os/tts و14 حالة تفاعلية للروبوت ديف." }
    ];

    const UPDATES = [
      { ver: "v22", status: "منفّذ حالياً", badge: "bg-[#10B981]/15 text-[#10B981]", title: "الإصدار المستقر Sound OS v22", items: ["إقلاع تلقائي عبر systemd بوضع --boot و3 رنّات تصاعدية.", "معالجة Kaiser-sinc بخطأ -72 dB ومقارنة --ab وفحص --beep-leak.", "10 رنّات صوتية مميزة + 14 حالة متحركة للروبوت ديف + تخزين TTS."] },
      { ver: "v22", status: "منفّذ حالياً", badge: "bg-[#0891B2]/15 text-[#0891B2]", title: "تحسينات اللهجة المصرية والمايك", items: ["قاموس تصحيح أخطاء Whisper المصرية التلقائي.", "معايرة الميكروفون التلقائية (20%–50%) وأوضاع البيت والجامعة والمترو.", "صمام الأمان validator مع حد أقصى 3 أوامر في الجملة."] },
      { ver: "roadmap", status: "قيد التطوير (v23)", badge: "bg-amber-500/15 text-amber-700", title: "حماية متقدمة للملفات والحذف", items: ["تفعيل أوامر النقل والنسخ الآمنة mv وcp بعلم -n لمنع الاستبدال.", "اشتراط تأكيد صوتي قبل الحذف + سلة مهملات آمنة (Safe Trash).", "حظر عمليات الحذف تلقائياً عند ارتفاع ضوضاء الغرفة."] },
      { ver: "roadmap", status: "مخطط (v23)", badge: "bg-slate-200 text-slate-700", title: "تكيّف العتاد والاختبار الميداني", items: ["اختيار تلقائي بين Whisper وVosk حسب إمكانيات الجهاز بدون إنترنت.", "تنفيذ 50 تجربة ميكروفون حقيقية لكل ميزة لقياس الدقة الميدانية.", "تحديث دليل COMMANDS_AND_SOUNDS.md الشامل."] }
    ];

    let selectedPkg = "full";

    function renderFeatures(cat) {
      const grid = document.getElementById("featureGrid");
      const list = cat === "all" ? FEATURES : FEATURES.filter(f => f.cat === cat);
      grid.innerHTML = list.map(f => `
        <article class="rounded-2xl bg-[#F8FAFC] p-5 border border-slate-200/80 hover:border-[#0891B2]/50 transition flex flex-col justify-between gap-4">
          <div>
            <div class="flex items-center justify-between gap-2 mb-2.5">
              <span class="mono text-xs font-semibold text-[#0891B2] bg-[#0891B2]/10 px-2.5 py-1 rounded-lg">${f.file}</span>
            </div>
            <h3 class="font-extrabold text-base text-[#0F172A]">${f.title}</h3>
            <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">${f.desc}</p>
          </div>
          <div class="pt-3 border-t border-slate-200/70 text-xs font-bold text-[#10B981]">
            أوامر: ${f.cmd}
          </div>
        </article>
      `).join("");
    }

    function renderUpdates(ver) {
      const grid = document.getElementById("updatesGrid");
      const list = ver === "all" ? UPDATES : UPDATES.filter(u => u.ver === ver);
      grid.innerHTML = list.map(u => `
        <div class="rounded-2xl bg-[#F8FAFC] p-5 border border-slate-200/80 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h3 class="font-extrabold text-base text-[#0F172A]">${u.title}</h3>
            <span class="px-2.5 py-1 rounded-full text-xs font-bold ${u.badge}">${u.status}</span>
          </div>
          <ul class="space-y-1.5 text-xs text-slate-600">
            ${u.items.map(i => `<li class="flex items-start gap-2"><span class="text-[#0891B2] font-bold">•</span><span>${i}</span></li>`).join("")}
          </ul>
        </div>
      `).join("");
    }

    function updateCompatibility() {
      const ram = parseInt(document.getElementById("ramSelect").value, 10);
      const gpu = document.getElementById("gpuSelect").value;
      const audio = document.getElementById("audioSelect").value === "pipewire" ? "PipeWire (wpctl)" : "PulseAudio (pactl)";
      const title = document.getElementById("compatTitle");
      const desc = document.getElementById("compatDesc");
      const badge = document.getElementById("compatBadge");

      if (ram >= 16 && gpu === "nvidia") {
        title.textContent = "التوصية: وضع الأداء الفائق (Whisper large-v3 + Ollama GPU)";
        desc.textContent = `عتادك مثالي لتشغيل أكبر نموذج عربي بأعلى دقة وزمن استجابة فائق مع ${audio}.`;
        badge.textContent = "أداء مثالي";
        badge.className = "shrink-0 px-3.5 py-1.5 rounded-xl bg-[#10B981] text-white text-xs font-bold";
      } else if (ram >= 8) {
        title.textContent = "التوصية: الوضع المتوازن (Whisper large-v3-turbo)";
        desc.textContent = `جهازك متوافق تماماً مع الإصدار v22 في الوضع المتوازن عبر المعالج مع ${audio}.`;
        badge.textContent = "متوافق 100%";
        badge.className = "shrink-0 px-3.5 py-1.5 rounded-xl bg-[#0891B2] text-white text-xs font-bold";
      } else {
        title.textContent = "التوصية: الوضع الخفيف (Vosk Offline)";
        desc.textContent = `مع ذاكرة 4 GB ننصح بتفعيل وضع Vosk الخفيف وتقليل استهلاك الذاكرة مع ${audio}.`;
        badge.textContent = "الوضع الخفيف";
        badge.className = "shrink-0 px-3.5 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-bold";
      }
    }

    const WIZARD_SCRIPT_TEMPLATE = "#!/usr/bin/env bash\n# ==============================================================================\n# Sound OS v22 - Guided Setup Wizard (Confirm -> Choose -> Install Requirements)\n# Team: Black Kernal\n# ==============================================================================\nset -euo pipefail\n\nAPP_NAME=\"Sound OS v22\"\nREPO_URL=\"https://github.com/om3ar200/Sound-Operating-System.git\"\nINSTALL_DIR=\"${HOME}/.local/share/sound_os\"\nAPP_DIR=\"${INSTALL_DIR}/app\"\nVENV_DIR=\"${INSTALL_DIR}/venv\"\nMODE=\"full\"\nENABLE_AUTOSTART=\"yes\"\n\n# ------------------------------------------------------------------------------\n# Python Self-Test (run with: ./sound_os_setup_wizard.sh --test)\n# ------------------------------------------------------------------------------\nrun_python_test() {\n  local py_bin=\"python3\"\n  if [[ -x \"${VENV_DIR}/bin/python\" ]]; then\n    py_bin=\"${VENV_DIR}/bin/python\"\n  fi\n\n  if ! command -v \"$py_bin\" >/dev/null 2>&1; then\n    echo \"[ERROR] python3 غير موجود على النظام.\" >&2\n    return 1\n  fi\n\n  APP_DIR=\"$APP_DIR\" VENV_DIR=\"$VENV_DIR\" INSTALL_DIR=\"$INSTALL_DIR\" REPO_URL=\"$REPO_URL\" \\\n  \"$py_bin\" - << 'EOF'\nimport importlib\nimport os\nimport shutil\nimport sys\n\nprint(\"=== Sound OS Setup Wizard - Python Self-Test ===\")\nprint(f\"Python Executable : {sys.executable}\")\nprint(f\"Python Version    : {sys.version.split()[0]}\")\n\nsystem_tools = [\"git\", \"python3\", \"ffmpeg\", \"espeak-ng\", \"curl\", \"zenity\"]\nprint(\"\\n[1] System Tools:\")\nmissing_tools = []\nfor tool in system_tools:\n    path = shutil.which(tool)\n    status = f\"OK ({path})\" if path else \"MISSING\"\n    print(f\"  - {tool:<12}: {status}\")\n    if not path and tool != \"zenity\":\n        missing_tools.append(tool)\n\napp_dir = os.environ.get(\"APP_DIR\", \"\")\nvenv_dir = os.environ.get(\"VENV_DIR\", \"\")\nprint(\"\\n[2] Project & Venv Paths:\")\npaths_ok = True\nfor label, p in [\n    (\"APP_DIR\", app_dir),\n    (\"VENV_DIR\", venv_dir),\n    (\"main.py\", os.path.join(app_dir, \"main.py\")),\n    (\"wake_word.py\", os.path.join(app_dir, \"wake_word.py\")),\n]:\n    exists = os.path.exists(p)\n    print(f\"  - {label:<12}: {'OK' if exists else 'NOT FOUND'} ({p})\")\n    if not exists:\n        paths_ok = False\n\nlibs = [\"whisper\", \"numpy\", \"scipy\", \"sounddevice\", \"piper\"]\nprint(\"\\n[3] Python Libraries:\")\nmissing_libs = []\nfor lib in libs:\n    try:\n        importlib.import_module(lib)\n        print(f\"  - {lib:<12}: OK\")\n    except Exception as exc:\n        print(f\"  - {lib:<12}: NOT INSTALLED ({exc})\")\n        missing_libs.append(lib)\n\nprint(\"\\n=== Test Summary ===\")\nif not missing_tools and paths_ok and not missing_libs:\n    print(\"RESULT: PASS - الملف والبيئة جاهزان ويعملان بنجاح.\")\n    sys.exit(0)\nelse:\n    print(\"RESULT: PARTIAL / NOT INSTALLED YET - الملف شغال، لكن بعض المتطلبات أو التثبيت لم يكتمل بعد.\")\n    sys.exit(0)\nEOF\n}\n\nif [[ \"${1:-}\" == \"--test\" ]]; then\n  run_python_test\n  exit $?\nfi\n\n# Detect GUI dialog tool (zenity) or fallback to CLI\nHAS_ZENITY=false\nif command -v zenity >/dev/null 2>&1 && [[ -n \"${DISPLAY:-}${WAYLAND_DISPLAY:-}\" ]]; then\n  HAS_ZENITY=true\nfi\n\nui_info() {\n  local title=\"$1\" msg=\"$2\"\n  if $HAS_ZENITY; then\n    zenity --info --title=\"$title\" --text=\"$msg\" --ok-label=\"التالي (Next)\" --width=480\n  else\n    echo -e \"\\n=== $title ===\\n$msg\"\n    read -r -p \"اضغط Enter للمتابعة (Next)...\" _\n  fi\n}\n\nui_confirm() {\n  local title=\"$1\" msg=\"$2\"\n  if $HAS_ZENITY; then\n    zenity --question --title=\"$title\" --text=\"$msg\" \\\n      --ok-label=\"موافق، ابدأ التنزيل والتثبيت (Install)\" \\\n      --cancel-label=\"إلغاء (Cancel)\" --width=520\n  else\n    echo -e \"\\n=== $title ===\\n$msg\"\n    read -r -p \"هل توافق على تنزيل المتطلبات والبدء؟ [y/N]: \" ans\n    [[ \"${ans,,}\" == \"y\" || \"${ans,,}\" == \"yes\" ]]\n  fi\n}\n\nui_choose_mode() {\n  if $HAS_ZENITY; then\n    local choice\n    choice=$(zenity --list --radiolist \\\n      --title=\"اختيار وضع التشغيل - $APP_NAME\" \\\n      --text=\"اختر النسخة المناسبة لإمكانيات جهازك:\" \\\n      --column=\"تحديد\" --column=\"الوضع\" --column=\"الوصف\" \\\n      TRUE \"full\" \"الوضع الكامل (Whisper large-v3 + Ollama) — موصى به لـ 16GB RAM\" \\\n      FALSE \"lite\" \"الوضع الخفيف (Whisper large-v3-turbo / Vosk) — مناسب لـ 8GB RAM\" \\\n      --ok-label=\"التالي (Next)\" --cancel-label=\"إلغاء\" --width=560 --height=260) || exit 1\n    MODE=\"$choice\"\n  else\n    echo -e \"\\nاختر وضع التشغيل:\"\n    echo \"  1) full (الوضع الكامل: Whisper large-v3 + Ollama)\"\n    echo \"  2) lite (الوضع الخفيف: large-v3-turbo / Vosk)\"\n    read -r -p \"اختيارك [1/2]: \" m\n    [[ \"${m}\" == \"2\" ]] && MODE=\"lite\" || MODE=\"full\"\n  fi\n}\n\nui_choose_autostart() {\n  if $HAS_ZENITY; then\n    if zenity --question --title=\"الإقلاع التلقائي (systemd)\" \\\n      --text=\"هل تريد تفعيل تشغيل Sound OS تلقائياً عند فتح الجهاز (موصى به للمستخدم الكفيف)؟\" \\\n      --ok-label=\"نعم، فعّل الإقلاع التلقائي (Next)\" \\\n      --cancel-label=\"لا، تشغيل يدوي فقط\" --width=480; then\n      ENABLE_AUTOSTART=\"yes\"\n    else\n      ENABLE_AUTOSTART=\"no\"\n    fi\n  else\n    read -r -p \"تفعيل الإقلاع التلقائي مع Linux (systemd)؟ [Y/n]: \" a\n    [[ \"${a,,}\" == \"n\" ]] && ENABLE_AUTOSTART=\"no\" || ENABLE_AUTOSTART=\"yes\"\n  fi\n}\n\ndetect_missing_system_pkgs() {\n  local missing=()\n  command -v git >/dev/null 2>&1 || missing+=(\"git\")\n  command -v python3 >/dev/null 2>&1 || missing+=(\"python3\")\n  python3 -m venv --help >/dev/null 2>&1 || missing+=(\"python3-venv\")\n  command -v pip3 >/dev/null 2>&1 || missing+=(\"python3-pip\")\n  command -v ffmpeg >/dev/null 2>&1 || missing+=(\"ffmpeg\")\n  command -v espeak-ng >/dev/null 2>&1 || missing+=(\"espeak-ng\")\n  command -v curl >/dev/null 2>&1 || missing+=(\"curl\")\n  echo \"${missing[*]:-}\"\n}\n\ninstall_system_pkgs() {\n  local pkgs=\"$1\"\n  [[ -z \"$pkgs\" ]] && return 0\n  echo \"جاري تثبيت اللغات وحزم النظام الناقصة: $pkgs\"\n  if command -v apt-get >/dev/null 2>&1; then\n    if $HAS_ZENITY && command -v pkexec >/dev/null 2>&1; then\n      pkexec bash -c \"apt-get update && apt-get install -y $pkgs\" || sudo bash -c \"apt-get update && apt-get install -y $pkgs\"\n    else\n      sudo bash -c \"apt-get update && apt-get install -y $pkgs\"\n    fi\n  elif command -v dnf >/dev/null 2>&1; then\n    if $HAS_ZENITY && command -v pkexec >/dev/null 2>&1; then\n      pkexec dnf install -y $pkgs || sudo dnf install -y $pkgs\n    else\n      sudo dnf install -y $pkgs\n    fi\n  elif command -v pacman >/dev/null 2>&1; then\n    if $HAS_ZENITY && command -v pkexec >/dev/null 2>&1; then\n      pkexec pacman -Sy --noconfirm $pkgs || sudo pacman -Sy --noconfirm $pkgs\n    else\n      sudo pacman -Sy --noconfirm $pkgs\n    fi\n  else\n    echo \"مدير الحزم غير معروف؛ يرجى تثبيت: $pkgs\" >&2\n    return 1\n  fi\n}\n\ndownload_project() {\n  mkdir -p \"$INSTALL_DIR\"\n  if [[ -f \"./main.py\" && -f \"./wake_word.py\" ]]; then\n    cp -r . \"$APP_DIR\"\n  elif [[ -d \"${APP_DIR}/.git\" ]]; then\n    git -C \"$APP_DIR\" pull --ff-only >/dev/null\n  else\n    git clone --depth 1 \"$REPO_URL\" \"$APP_DIR\" >/dev/null\n  fi\n}\n\nrun_installation() {\n  local missing_pkgs=\"$1\"\n\n  # تثبيت حزم النظام خارج الـ pipe حتى يعمل sudo / pkexec لطلب كلمة المرور بشكل سليم\n  if [[ -n \"$missing_pkgs\" ]]; then\n    install_system_pkgs \"$missing_pkgs\"\n  fi\n\n  {\n    echo \"25\"; echo \"# جاري تنزيل ملفات مشروع Sound OS v22 إلى $APP_DIR...\"\n    download_project\n\n    echo \"45\"; echo \"# جاري إنشاء البيئة المعزولة Python venv في $VENV_DIR...\"\n    python3 -m venv \"$VENV_DIR\"\n    \"${VENV_DIR}/bin/pip\" install --upgrade pip wheel >/dev/null\n\n    echo \"65\"; echo \"# جاري تنزيل وتثبيت مكتبات requirements...\"\n    cd \"$APP_DIR\"\n    if [[ -f \"./requirements.txt\" ]]; then\n      \"${VENV_DIR}/bin/pip\" install -r ./requirements.txt >/dev/null\n    else\n      \"${VENV_DIR}/bin/pip\" install openai-whisper numpy scipy sounddevice piper-tts >/dev/null\n    fi\n\n    echo \"85\"; echo \"# جاري تجهيز حزم الصوت العربي (setup_voice.sh)...\"\n    if [[ -x \"./setup_voice.sh\" ]]; then\n      ./setup_voice.sh --mode \"$MODE\" >/dev/null\n    fi\n\n    echo \"95\"; echo \"# جاري إعداد الإقلاع التلقائي...\"\n    if [[ \"$ENABLE_AUTOSTART\" == \"yes\" && -x \"./install_autostart.sh\" ]]; then\n      ./install_autostart.sh --boot >/dev/null\n    fi\n\n    echo \"100\"; echo \"# اكتمل تنزيل وتثبيت Sound OS v22 وجميع المتطلبات بنجاح!\"\n  } | if $HAS_ZENITY; then\n    zenity --progress --title=\"جاري تنزيل وتثبيت $APP_NAME\" --text=\"بدء التثبيت...\" --percentage=0 --auto-close --width=500\n  else\n    while IFS= read -r line; do echo \"$line\"; done\n  fi\n}\n\n# --- Step 1: Immediate Scan & Confirmation ---\nMISSING=$(detect_missing_system_pkgs)\nDEP_MSG=\"مرحباً بك في معالج تثبيت $APP_NAME (فريق Black Kernal).\\n\\nسيقوم المعالج بتنزيل المشروع إلى:\\n$APP_DIR\\nوتثبيت بيئة Python ومكتبات requirements.txt.\"\nif [[ -n \"$MISSING\" ]]; then\n  DEP_MSG=\"$DEP_MSG\\n\\nكما تم رصد لغات/حزم نظام ناقصة على جهازك:\\n• $MISSING\\nوسيتم تنزيلها وتثبيتها تلقائياً.\"\nfi\nDEP_MSG=\"$DEP_MSG\\n\\nهل توافق على البدء في تنزيل المتطلبات والتثبيت الآن؟\"\n\nif ! ui_confirm \"تأكيد التثبيت - $APP_NAME\" \"$DEP_MSG\"; then\n  ui_info \"تم الإلغاء\" \"تم إلغاء التثبيت بناءً على طلبك.\"\n  exit 0\nfi\n\n# --- Step 2: Mode & Autostart ---\nui_choose_mode\nui_choose_autostart\n\n# --- Step 3: Execute System Packages + Project + Requirements Installation ---\nrun_installation \"$MISSING\"\n\n# --- Step 4: Finish ---\nui_info \"اكتمل التثبيت\" \\\n  \"تم تنزيل وتثبيت $APP_NAME (وضع: $MODE) وجميع المتطلبات في $APP_DIR بنجاح!\\nيمكنك الآن إعادة تشغيل الجهاز أو قول «ساوند» للبدء.\""; then\n    py_bin=\"${VENV_DIR}/bin/python\"\n  fi\n\n  if ! command -v \"$py_bin\" >/dev/null 2>&1; then\n    echo \"[ERROR] python3 غير موجود على النظام.\" >&2\n    return 1\n  fi\n\n  APP_DIR=\"$APP_DIR\" VENV_DIR=\"$VENV_DIR\" INSTALL_DIR=\"$INSTALL_DIR\" REPO_URL=\"$REPO_URL\" \\\n  \"$py_bin\" - << 'EOF'\nimport importlib\nimport os\nimport shutil\nimport sys\n\nprint(\"=== Sound OS Setup Wizard - Python Self-Test ===\")\nprint(f\"Python Executable : {sys.executable}\")\nprint(f\"Python Version    : {sys.version.split()[0]}\")\n\n# 1. Check required system commands\nsystem_tools = [\"git\", \"python3\", \"ffmpeg\", \"espeak-ng\", \"curl\", \"zenity\"]\nprint(\"\\n[1] System Tools:\")\nmissing_tools = []\nfor tool in system_tools:\n    path = shutil.which(tool)\n    status = f\"OK ({path})\" if path else \"MISSING\"\n    print(f\"  - {tool:<12}: {status}\")\n    if not path and tool != \"zenity\":\n        missing_tools.append(tool)\n\n# 2. Check installation paths\napp_dir = os.environ.get(\"APP_DIR\", \"\")\nvenv_dir = os.environ.get(\"VENV_DIR\", \"\")\nprint(\"\\n[2] Project & Venv Paths:\")\npaths_ok = True\nfor label, p in [\n    (\"APP_DIR\", app_dir),\n    (\"VENV_DIR\", venv_dir),\n    (\"main.py\", os.path.join(app_dir, \"main.py\")),\n    (\"wake_word.py\", os.path.join(app_dir, \"wake_word.py\")),\n]:\n    exists = os.path.exists(p)\n    print(f\"  - {label:<12}: {'OK' if exists else 'NOT FOUND'} ({p})\")\n    if not exists:\n        paths_ok = False\n\n# 3. Check Python libraries\nlibs = [\"whisper\", \"numpy\", \"scipy\", \"sounddevice\", \"piper\"]\nprint(\"\\n[3] Python Libraries:\")\nmissing_libs = []\nfor lib in libs:\n    try:\n        importlib.import_module(lib)\n        print(f\"  - {lib:<12}: OK\")\n    except Exception as exc:\n        print(f\"  - {lib:<12}: NOT INSTALLED ({exc})\")\n        missing_libs.append(lib)\n\nprint(\"\\n=== Test Summary ===\")\nif not missing_tools and paths_ok and not missing_libs:\n    print(\"RESULT: PASS - الملف والبيئة جاهزان ويعملان بنجاح.\")\n    sys.exit(0)\nelse:\n    print(\"RESULT: PARTIAL / NOT INSTALLED YET - الملف شغال، لكن بعض المتطلبات أو التثبيت لم يكتمل بعد.\")\n    sys.exit(0)\nEOF\n}\n\nif [[ \"${1:-}\" == \"--test\" ]]; then\n  run_python_test\n  exit $?\nfi\n\n# Detect GUI dialog tool (zenity) or fallback to CLI\nHAS_ZENITY=false\nif command -v zenity >/dev/null 2>&1 && [[ -n \"${DISPLAY:-}${WAYLAND_DISPLAY:-}\" ]]; then\n  HAS_ZENITY=true\nfi\n\nui_info() {\n  local title=\"$1\" msg=\"$2\"\n  if $HAS_ZENITY; then\n    zenity --info --title=\"$title\" --text=\"$msg\" --ok-label=\"التالي (Next)\" --width=480\n  else\n    echo -e \"\\n=== $title ===\\n$msg\"\n    read -r -p \"اضغط Enter للمتابعة (Next)...\" _\n  fi\n}\n\nui_confirm() {\n  local title=\"$1\" msg=\"$2\"\n  if $HAS_ZENITY; then\n    zenity --question --title=\"$title\" --text=\"$msg\" \\\n      --ok-label=\"موافق، ابدأ التنزيل والتثبيت (Install)\" \\\n      --cancel-label=\"إلغاء (Cancel)\" --width=500\n  else\n    echo -e \"\\n=== $title ===\\n$msg\"\n    read -r -p \"هل توافق على المتابعة؟ [y/N]: \" ans\n    [[ \"${ans,,}\" == \"y\" || \"${ans,,}\" == \"yes\" ]]\n  fi\n}\n\nui_choose_mode() {\n  if $HAS_ZENITY; then\n    local choice\n    choice=$(zenity --list --radiolist \\\n      --title=\"اختيار وضع التشغيل - $APP_NAME\" \\\n      --text=\"اختر النسخة المناسبة لإمكانيات جهازك:\" \\\n      --column=\"تحديد\" --column=\"الوضع\" --column=\"الوصف\" \\\n      TRUE \"full\" \"الوضع الكامل (Whisper large-v3 + Ollama) — موصى به لـ 16GB RAM\" \\\n      FALSE \"lite\" \"الوضع الخفيف (Whisper large-v3-turbo / Vosk) — مناسب لـ 8GB RAM\" \\\n      --ok-label=\"التالي (Next)\" --cancel-label=\"إلغاء\" --width=560 --height=260) || exit 1\n    MODE=\"$choice\"\n  else\n    echo -e \"\\nاختر وضع التشغيل:\"\n    echo \"  1) full (الوضع الكامل: Whisper large-v3 + Ollama)\"\n    echo \"  2) lite (الوضع الخفيف: large-v3-turbo / Vosk)\"\n    read -r -p \"اختيارك [1/2]: \" m\n    [[ \"${m}\" == \"2\" ]] && MODE=\"lite\" || MODE=\"full\"\n  fi\n}\n\nui_choose_autostart() {\n  if $HAS_ZENITY; then\n    if zenity --question --title=\"الإقلاع التلقائي (systemd)\" \\\n      --text=\"هل تريد تفعيل تشغيل Sound OS تلقائياً عند فتح الجهاز (موصى به للمستخدم الكفيف)؟\" \\\n      --ok-label=\"نعم، فعّل الإقلاع التلقائي (Next)\" \\\n      --cancel-label=\"لا، تشغيل يدوي فقط\" --width=480; then\n      ENABLE_AUTOSTART=\"yes\"\n    else\n      ENABLE_AUTOSTART=\"no\"\n    fi\n  else\n    read -r -p \"تفعيل الإقلاع التلقائي مع Linux (systemd)؟ [Y/n]: \" a\n    [[ \"${a,,}\" == \"n\" ]] && ENABLE_AUTOSTART=\"no\" || ENABLE_AUTOSTART=\"yes\"\n  fi\n}\n\ndetect_missing_system_pkgs() {\n  local missing=()\n  command -v git >/dev/null 2>&1 || missing+=(\"git\")\n  command -v python3 >/dev/null 2>&1 || missing+=(\"python3\")\n  python3 -m venv --help >/dev/null 2>&1 || missing+=(\"python3-venv\")\n  command -v pip3 >/dev/null 2>&1 || missing+=(\"python3-pip\")\n  command -v ffmpeg >/dev/null 2>&1 || missing+=(\"ffmpeg\")\n  command -v espeak-ng >/dev/null 2>&1 || missing+=(\"espeak-ng\")\n  command -v curl >/dev/null 2>&1 || missing+=(\"curl\")\n  echo \"${missing[*]:-}\"\n}\n\ninstall_system_pkgs() {\n  local pkgs=\"$1\"\n  [[ -z \"$pkgs\" ]] && return 0\n  if command -v apt-get >/dev/null 2>&1; then\n    pkexec bash -c \"apt-get update && apt-get install -y $pkgs\" 2>/dev/null || sudo bash -c \"apt-get update && apt-get install -y $pkgs\"\n  elif command -v dnf >/dev/null 2>&1; then\n    pkexec dnf install -y $pkgs 2>/dev/null || sudo dnf install -y $pkgs\n  elif command -v pacman >/dev/null 2>&1; then\n    pkexec pacman -Sy --noconfirm $pkgs 2>/dev/null || sudo pacman -Sy --noconfirm $pkgs\n  else\n    echo \"مدير الحزم غير معروف؛ يرجى تثبيت: $pkgs\" >&2\n    return 1\n  fi\n}\n\ndownload_project() {\n  mkdir -p \"$INSTALL_DIR\"\n  if [[ -f \"./main.py\" && -f \"./wake_word.py\" ]]; then\n    # إذا شُغّل المعالج من داخل مجلد المشروع مباشرة\n    cp -r . \"$APP_DIR\"\n  elif [[ -d \"${APP_DIR}/.git\" ]]; then\n    git -C \"$APP_DIR\" pull --ff-only >/dev/null\n  else\n    git clone --depth 1 \"$REPO_URL\" \"$APP_DIR\" >/dev/null\n  fi\n}\n\nrun_installation() {\n  local missing_pkgs=\"$1\"\n  {\n    echo \"10\"; echo \"# جاري التحقق من بيئة النظام والحزم...\"\n    if [[ -n \"$missing_pkgs\" ]]; then\n      echo \"22\"; echo \"# جاري تثبيت اللغات والمكتبات الناقصة ($missing_pkgs)...\"\n      install_system_pkgs \"$missing_pkgs\"\n    fi\n\n    echo \"38\"; echo \"# جاري تنزيل ملفات مشروع Sound OS v22 إلى $APP_DIR...\"\n    download_project\n\n    echo \"55\"; echo \"# جاري إنشاء البيئة المعزولة Python venv في $VENV_DIR...\"\n    python3 -m venv \"$VENV_DIR\"\n    \"${VENV_DIR}/bin/pip\" install --upgrade pip wheel >/dev/null\n\n    echo \"70\"; echo \"# جاري تثبيت مكتبات الذكاء الاصطناعي والصوت...\"\n    cd \"$APP_DIR\"\n    if [[ -f \"./requirements.txt\" ]]; then\n      \"${VENV_DIR}/bin/pip\" install -r ./requirements.txt >/dev/null\n    else\n      \"${VENV_DIR}/bin/pip\" install openai-whisper numpy scipy sounddevice piper-tts >/dev/null\n    fi\n\n    echo \"84\"; echo \"# جاري تجهيز حزم الصوت العربي (setup_voice.sh)...\"\n    if [[ -x \"./setup_voice.sh\" ]]; then\n      ./setup_voice.sh --mode \"$MODE\" >/dev/null\n    fi\n\n    echo \"94\"; echo \"# جاري إعداد الإقلاع التلقائي...\"\n    if [[ \"$ENABLE_AUTOSTART\" == \"yes\" && -x \"./install_autostart.sh\" ]]; then\n      ./install_autostart.sh --boot >/dev/null\n    fi\n\n    echo \"100\"; echo \"# اكتمل تنزيل وتثبيت Sound OS v22 بنجاح!\"\n  } | if $HAS_ZENITY; then\n    zenity --progress --title=\"جاري تنزيل وتثبيت $APP_NAME\" --text=\"بدء التثبيت...\" --percentage=0 --auto-close --width=500\n  else\n    while IFS= read -r line; do echo \"$line\"; done\n  fi\n}\n\n# --- Step 1: Welcome ---\nui_info \"معالج تثبيت $APP_NAME\" \\\n  \"مرحباً بك في معالج تثبيت Sound OS v22 من فريق Black Kernal.\\n\\nسيقوم هذا المعالج بتنزيل ملفات المشروع، فحص جهازك، تثبيت المتطلبات الناقصة بعد موافقتك، وإعداد المساعد الصوتي للعمل مباشرة.\"\n\n# --- Step 2: Mode & Autostart ---\nui_choose_mode\nui_choose_autostart\n\n# --- Step 3: Dependency Scan & User Approval ---\nMISSING=$(detect_missing_system_pkgs)\nDEP_MSG=\"سيتم تنزيل مشروع Sound OS إلى:\\n$APP_DIR\\n\\nكما سيتم إنشاء بيئة Python وتثبيت مكتبات المشروع.\"\nif [[ -n \"$MISSING\" ]]; then\n  DEP_MSG=\"سيتم تنزيل مشروع Sound OS إلى:\\n$APP_DIR\\n\\nكما تم رصد متطلبات ناقصة على جهازك:\\n• $MISSING\\n\\nسيتم تنزيلها وتثبيتها تلقائياً بعد موافقتك. هل توافق على البدء؟\"\nfi\n\nif ! ui_confirm \"موافقة التنزيل والتثبيت - $APP_NAME\" \"$DEP_MSG\"; then\n  ui_info \"تم الإلغاء\" \"تم إلغاء التثبيت بناءً على طلبك.\"\n  exit 0\nfi\n\n# --- Step 4: Execute Download & Installation ---\nrun_installation \"$MISSING\"\n\n# --- Step 5: Finish ---\nui_info \"اكتمل التثبيت\" \\\n  \"تم تنزيل وتثبيت $APP_NAME (وضع: $MODE) في $APP_DIR بنجاح!\\nيمكنك الآن إعادة تشغيل الجهاز أو قول «ساوند» للبدء.\"";

    function triggerDownload() {
      const scriptContent = selectedPkg === "lite"
        ? WIZARD_SCRIPT_TEMPLATE.replace('MODE="full"', 'MODE="lite"')
        : WIZARD_SCRIPT_TEMPLATE;
      const blob = new Blob([scriptContent], { type: "application/x-sh;charset=utf-8" });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "sound_os_setup_wizard.sh";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      document.getElementById("modalPkgName").textContent =
        selectedPkg === "lite" ? "معالج التثبيت التفاعلي (الوضع الخفيف Turbo / Vosk)" : "معالج التثبيت التفاعلي (الحزمة الكاملة v22)";
      document.getElementById("downloadModal").classList.remove("hidden");
    }

    function copyInstallCommand() {
      const cmd = "chmod +x sound_os_setup_wizard.sh && ./sound_os_setup_wizard.sh";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cmd).catch(() => {});
      } else {
        const ta = document.createElement("textarea");
        ta.value = cmd;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      const toast = document.getElementById("copyToast");
      toast.classList.remove("hidden");
      setTimeout(() => toast.classList.add("hidden"), 2500);
    }

    document.addEventListener("DOMContentLoaded", () => {
      if (window.lucide) window.lucide.createIcons();
      renderFeatures("all");
      renderUpdates("all");
      updateCompatibility();

      document.getElementById("mobileMenuBtn").addEventListener("click", () => {
        document.getElementById("mobileMenu").classList.toggle("hidden");
      });

      document.querySelectorAll(".dave-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const st = DAVE_STATES[btn.dataset.state];
          document.querySelectorAll(".dave-btn").forEach(b => {
            b.className = "dave-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition";
          });
          btn.className = "dave-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-[#0891B2] text-white transition";
          document.getElementById("daveStateTitle").textContent = st.title;
          document.getElementById("daveBadge").className = `inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold ${st.badgeClass}`;
          document.getElementById("daveBubble").textContent = st.bubble;
          document.getElementById("daveTechMeta").innerHTML = `الإشارة: <span class="mono font-semibold text-[#0891B2]">${st.meta}</span>`;
        });
      });

      document.querySelectorAll(".feat-tab").forEach(btn => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".feat-tab").forEach(b => {
            b.className = "feat-tab px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition";
          });
          btn.className = "feat-tab px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#0F172A] text-white transition";
          renderFeatures(btn.dataset.cat);
        });
      });

      document.querySelectorAll(".upd-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".upd-btn").forEach(b => {
            b.className = "upd-btn px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition";
          });
          btn.className = "upd-btn px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#0F172A] text-white transition";
          renderUpdates(btn.dataset.ver);
        });
      });

      ["ramSelect", "gpuSelect", "audioSelect"].forEach(id => {
        document.getElementById(id).addEventListener("change", updateCompatibility);
      });

      document.querySelectorAll(".pkg-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          selectedPkg = btn.dataset.pkg;
          document.querySelectorAll(".pkg-btn").forEach(b => {
            b.className = "pkg-btn text-right p-4 rounded-2xl border border-slate-700 bg-slate-800/60 hover:border-slate-500 transition";
          });
          btn.className = "pkg-btn text-right p-4 rounded-2xl border-2 border-[#0891B2] bg-[#0891B2]/15 transition";
          document.getElementById("downloadBtnLabel").textContent =
            selectedPkg === "lite" ? "تنزيل الحزمة الخفيفة v22 (.sh)" : "تنزيل مثبت Sound OS v22 (.sh)";
          document.getElementById("terminalBlock").textContent =
            selectedPkg === "lite"
              ? "chmod +x sound_os_setup_wizard.sh\n./sound_os_setup_wizard.sh"
              : "chmod +x sound_os_setup_wizard.sh\n./sound_os_setup_wizard.sh";
        });
      });

      document.getElementById("primaryDownloadBtn").addEventListener("click", triggerDownload);
      document.getElementById("navDownloadBtn").addEventListener("click", triggerDownload);
      document.getElementById("copyCmdBtn").addEventListener("click", copyInstallCommand);
      document.getElementById("closeModalBtn").addEventListener("click", () => {
        document.getElementById("downloadModal").classList.add("hidden");
      });
      document.getElementById("modalOkBtn").addEventListener("click", () => {
        document.getElementById("downloadModal").classList.add("hidden");
      });
    });
