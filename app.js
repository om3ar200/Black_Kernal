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
      { cat: "gui", title: "النطق السريع وواجهة كيرنل", file: "speak.py · gui.py · robot_signal.py", cmd: "«واجهة» · «الراوي»", desc: "نطق فوري عبر Piper مخزن في ~/.cache/sound_os/tts و14 حالة تفاعلية للروبوت كيرنل." }
    ];

    const UPDATES = [
      { ver: "v1.5", status: "منفّذ حالياً", badge: "bg-[#10B981]/15 text-[#10B981]", title: "الإصدار المستقر Kernal v1.5", items: ["إقلاع تلقائي عبر systemd بوضع --boot و3 رنّات تصاعدية.", "معالجة Kaiser-sinc بخطأ -72 dB ومقارنة --ab وفحص --beep-leak.", "10 رنّات صوتية مميزة + 14 حالة متحركة للروبوت كيرنل + تخزين TTS."] },
      { ver: "v1.5", status: "منفّذ حالياً", badge: "bg-[#0891B2]/15 text-[#0891B2]", title: "تحسينات اللهجة المصرية والمايك", items: ["قاموس تصحيح أخطاء Whisper المصرية التلقائي.", "معايرة الميكروفون التلقائية (20%–50%) وأوضاع البيت والجامعة والمترو.", "صمام الأمان validator مع حد أقصى 3 أوامر في الجملة."] },
      { ver: "roadmap", status: "قيد التطوير (v2)", badge: "bg-amber-500/15 text-amber-700", title: "حماية متقدمة للملفات والحذف", items: ["تفعيل أوامر النقل والنسخ الآمنة mv وcp بعلم -n لمنع الاستبدال.", "اشتراط تأكيد صوتي قبل الحذف + سلة مهملات آمنة (Safe Trash).", "حظر عمليات الحذف تلقائياً عند ارتفاع ضوضاء الغرفة."] },
      { ver: "roadmap", status: "مخطط (v2)", badge: "bg-slate-200 text-slate-700", title: "تكيّف العتاد والاختبار الميداني", items: ["اختيار تلقائي بين Whisper وVosk حسب إمكانيات الجهاز بدون إنترنت.", "تنفيذ 50 تجربة ميكروفون حقيقية لكل ميزة لقياس الدقة الميدانية.", "تحديث دليل COMMANDS_AND_SOUNDS.md الشامل."] }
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
        desc.textContent = `جهازك متوافق تماماً مع الإصدار v1.5 في الوضع المتوازن عبر المعالج مع ${audio}.`;
        badge.textContent = "متوافق 100%";
        badge.className = "shrink-0 px-3.5 py-1.5 rounded-xl bg-[#0891B2] text-white text-xs font-bold";
      } else {
        title.textContent = "التوصية: الوضع الأساسي (Offline)";
        desc.textContent = `مع ذاكرة 4 GB ننصح بتقليل استهلاك الذاكرة في الخلفية مع ${audio}.`;
        badge.textContent = "متوافق";
        badge.className = "shrink-0 px-3.5 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-bold";
      }
    }

    const WIZARD_SCRIPT_TEMPLATE = "#!/usr/bin/env bash\n# ==============================================================================\n# Sound OS v22 - Guided Setup Wizard (Ask Permission -> Download -> Install)\n# Team: Black Kernal\n# ==============================================================================\nset -euo pipefail\n\nAPP_NAME=\"Sound OS v22\"\nREPO_URL=\"https://github.com/om3ar200/Sound-Operating-System.git\"\nINSTALL_DIR=\"${HOME}/.local/share/sound_os\"\nAPP_DIR=\"${INSTALL_DIR}/app\"\nVENV_DIR=\"${INSTALL_DIR}/venv\"\nMODE=\"full\"\nENABLE_AUTOSTART=\"no\"\n\n# ------------------------------------------------------------------------------\n# Python Self-Test (run with: ./sound_os_setup_wizard.sh --test)\n# ------------------------------------------------------------------------------\nrun_python_test() {\n  local py_bin=\"python3\"\n  if [[ -x \"${VENV_DIR}/bin/python\" ]]; then\n    py_bin=\"${VENV_DIR}/bin/python\"\n  fi\n\n  if ! command -v \"$py_bin\" >/dev/null 2>&1; then\n    echo \"[ERROR] python3 غير موجود على النظام.\" >&2\n    return 1\n  fi\n\n  APP_DIR=\"$APP_DIR\" VENV_DIR=\"$VENV_DIR\" INSTALL_DIR=\"$INSTALL_DIR\" REPO_URL=\"$REPO_URL\" \\\n  \"$py_bin\" - << 'EOF'\nimport importlib\nimport os\nimport shutil\nimport sys\n\nprint(\"=== Sound OS Setup Wizard - Python Self-Test ===\")\nprint(f\"Python Executable : {sys.executable}\")\nprint(f\"Python Version    : {sys.version.split()[0]}\")\n\nsystem_tools = [\"git\", \"python3\", \"ffmpeg\", \"espeak-ng\", \"curl\", \"zstd\", \"brightnessctl\", \"zenity\"]\nprint(\"\\n[1] System Tools:\")\nmissing_tools = []\nfor tool in system_tools:\n    path = shutil.which(tool)\n    status = f\"OK ({path})\" if path else \"MISSING\"\n    print(f\" - {tool:<14}: {status}\")\n    if not path and tool not in (\"zenity\", \"brightnessctl\"):\n        missing_tools.append(tool)\n\napp_dir = os.environ.get(\"APP_DIR\", \"\")\nvenv_dir = os.environ.get(\"VENV_DIR\", \"\")\nprint(\"\\n[2] Project & Venv Paths:\")\npaths_ok = True\nfor label, p in [\n    (\"APP_DIR\", app_dir),\n    (\"VENV_DIR\", venv_dir),\n    (\"main.py\", os.path.join(app_dir, \"main.py\")),\n    (\"wake_word.py\", os.path.join(app_dir, \"wake_word.py\")),\n]:\n    exists = os.path.exists(p)\n    print(f\" - {label:<14}: {'OK' if exists else 'NOT FOUND'} ({p})\")\n    if not exists:\n        paths_ok = False\n\nlibs = [\"faster_whisper\", \"speech_recognition\", \"pyaudio\", \"numpy\", \"piper\"]\nprint(\"\\n[3] Python Libraries:\")\nmissing_libs = []\nfor lib in libs:\n    try:\n        importlib.import_module(lib)\n        print(f\" - {lib:<18}: OK\")\n    except Exception as exc:\n        print(f\" - {lib:<18}: NOT INSTALLED ({exc})\")\n        missing_libs.append(lib)\n\nprint(\"\\n=== Test Summary ===\")\nif not missing_tools and paths_ok and not missing_libs:\n    print(\"RESULT: PASS - جميع الأدوات والمكتبات جاهزة للعمل.\")\nelse:\n    print(\"RESULT: PARTIAL / NOT INSTALLED YET - توجد أدوات أو مكتبات غير مثبتة بعد.\")\nEOF\n}\n\nif [[ \"${1:-}\" == \"--test\" ]]; then\n  run_python_test\n  exit $?\nfi\n\n# ------------------------------------------------------------------------------\n# UI Helpers (Zenity GUI with CLI fallback)\n# ------------------------------------------------------------------------------\nHAS_ZENITY=false\nif command -v zenity >/dev/null 2>&1 && [[ -n \"${DISPLAY:-}${WAYLAND_DISPLAY:-}\" ]]; then\n  HAS_ZENITY=true\nfi\n\nui_info() {\n  local title=\"$1\" msg=\"$2\"\n  if $HAS_ZENITY; then\n    zenity --info --title=\"$title\" --text=\"$msg\" --ok-label=\"موافق (OK)\" --width=500\n  else\n    echo -e \"\\n=== $title ===\\n$msg\"\n    read -r -p \"اضغط Enter للمتابعة...\" _\n  fi\n}\n\nui_confirm() {\n  local title=\"$1\" msg=\"$2\"\n  local ok_label=\"${3:-نعم، أوافق (Yes)}\"\n  local cancel_label=\"${4:-تخطي / إلغاء (No)}\"\n  if $HAS_ZENITY; then\n    zenity --question --title=\"$title\" --text=\"$msg\" \\\n      --ok-label=\"$ok_label\" --cancel-label=\"$cancel_label\" --width=540\n  else\n    echo -e \"\\n=== $title ===\\n$msg\"\n    read -r -p \"هل توافق على المتابعة؟ [y/N]: \" ans\n    [[ \"${ans,,}\" == \"y\" || \"${ans,,}\" == \"yes\" ]]\n  fi\n}\n\nui_choose_mode() {\n  if $HAS_ZENITY; then\n    local choice\n    choice=$(zenity --list --radiolist \\\n      --title=\"اختيار وضع التثبيت - $APP_NAME\" \\\n      --text=\"اختر وضع التشغيل المناسب لجهازك:\" \\\n      --column=\"اختيار\" --column=\"الوضع\" --column=\"الوصف\" \\\n      TRUE \"full\" \"الوضع الكامل (Whisper large-v3 + Ollama) - مناسب لـ 16GB RAM فأكثر\" \\\n      FALSE \"lite\" \"الوضع الخفيف (نموذج أخف) - مناسب لـ 8GB RAM\" \\\n      --ok-label=\"التالي\" --cancel-label=\"إلغاء\" --width=580 --height=260) || exit 1\n    MODE=\"$choice\"\n  else\n    echo -e \"\\nاختر وضع التثبيت:\"\n    echo \"  1) full (الوضع الكامل: Whisper large-v3 + Ollama)\"\n    echo \"  2) lite (الوضع الخفيف)\"\n    read -r -p \"[1/2] الاختيار [1]: \" m\n    [[ \"${m}\" == \"2\" ]] && MODE=\"lite\" || MODE=\"full\"\n  fi\n}\n\n# ------------------------------------------------------------------------------\n# Dependency Detection & Installation\n# ------------------------------------------------------------------------------\ndetect_missing_system_pkgs() {\n  local missing=()\n  command -v git >/dev/null 2>&1 || missing+=(\"git\")\n  command -v python3 >/dev/null 2>&1 || missing+=(\"python3\")\n  python3 -m venv --help >/dev/null 2>&1 || missing+=(\"python3-venv\")\n  command -v pip3 >/dev/null 2>&1 || missing+=(\"python3-pip\")\n  command -v ffmpeg >/dev/null 2>&1 || missing+=(\"ffmpeg\")\n  command -v espeak-ng >/dev/null 2>&1 || missing+=(\"espeak-ng\")\n  command -v curl >/dev/null 2>&1 || missing+=(\"curl\")\n  command -v zstd >/dev/null 2>&1 || missing+=(\"zstd\")\n  command -v brightnessctl >/dev/null 2>&1 || missing+=(\"brightnessctl\")\n\n  if command -v dpkg >/dev/null 2>&1; then\n    dpkg -s portaudio19-dev >/dev/null 2>&1 || missing+=(\"portaudio19-dev\")\n    dpkg -s python3-dev >/dev/null 2>&1 || missing+=(\"python3-dev\")\n  fi\n  echo \"${missing[*]:-}\"\n}\n\ninstall_system_pkgs() {\n  local pkgs=\"$1\"\n  [[ -z \"$pkgs\" ]] && return 0\n  echo \"⏳ جاري تثبيت حزم النظام: $pkgs\"\n  if command -v apt-get >/dev/null 2>&1; then\n    if $HAS_ZENITY && command -v pkexec >/dev/null 2>&1; then\n      pkexec bash -c \"apt-get update && apt-get install -y $pkgs\" || sudo bash -c \"apt-get update && apt-get install -y $pkgs\"\n    else\n      sudo bash -c \"apt-get update && apt-get install -y $pkgs\"\n    fi\n  elif command -v dnf >/dev/null 2>&1; then\n    if $HAS_ZENITY && command -v pkexec >/dev/null 2>&1; then\n      pkexec dnf install -y $pkgs || sudo dnf install -y $pkgs\n    else\n      sudo dnf install -y $pkgs\n    fi\n  elif command -v pacman >/dev/null 2>&1; then\n    if $HAS_ZENITY && command -v pkexec >/dev/null 2>&1; then\n      pkexec pacman -Sy --noconfirm $pkgs || sudo pacman -Sy --noconfirm $pkgs\n    else\n      sudo pacman -Sy --noconfirm $pkgs\n    fi\n  else\n    echo \"❌ تعذر تحديد مدير الحزم. ثبّت هذه الحزم يدوياً: $pkgs\" >&2\n    return 1\n  fi\n}\n\ndownload_project() {\n  mkdir -p \"$INSTALL_DIR\"\n  if [[ -f \"./main.py\" && -f \"./wake_word.py\" ]]; then\n    echo \"📁 نسخ ملفات المشروع الحالية إلى $APP_DIR...\"\n    mkdir -p \"$APP_DIR\"\n    cp -r . \"$APP_DIR\"\n  elif [[ -d \"${APP_DIR}/.git\" ]]; then\n    echo \"🔄 تحديث المشروع الموجود في $APP_DIR...\"\n    git -C \"$APP_DIR\" pull --ff-only\n  else\n    echo \"⬇️ تنزيل المشروع من $REPO_URL إلى $APP_DIR...\"\n    git clone --depth 1 \"$REPO_URL\" \"$APP_DIR\"\n  fi\n}\n\ninstall_python_requirements() {\n  echo \"🐍 إنشاء البيئة الافتراضية في $VENV_DIR...\"\n  python3 -m venv \"$VENV_DIR\"\n  \"${VENV_DIR}/bin/pip\" install --upgrade pip wheel\n\n  cd \"$APP_DIR\"\n  if [[ -f \"./requirements.txt\" ]]; then\n    echo \"📦 تثبيت المكتبات من requirements.txt...\"\n    \"${VENV_DIR}/bin/pip\" install -r ./requirements.txt\n  else\n    echo \"📦 تثبيت مكتبات بايثون الأساسية...\"\n    \"${VENV_DIR}/bin/pip\" install faster-whisper SpeechRecognition pyaudio numpy piper-tts\n  fi\n}\n\n# ------------------------------------------------------------------------------\n# Step-by-Step Guided Flow (Permission before every download/install action)\n# ------------------------------------------------------------------------------\n\n# 1) الترحيب والاستئذان العام لبدء المعالج\nif ! ui_confirm \"معالج التثبيت - $APP_NAME\" \\\n  \"مرحباً بك في معالج تثبيت $APP_NAME (فريق Black Kernal).\\n\\nلن يتم تنزيل أو تثبيت أي ملفات إلا بعد أخذ إذنك في كل خطوة.\\nالمسار المقترح للتثبيت:\\n$APP_DIR\\n\\nهل تريد المتابعة؟\" \\\n  \"بدء الإعداد\" \"إلغاء\"; then\n  ui_info \"تم الإلغاء\" \"تم إلغاء التثبيت بناءً على طلبك.\"\n  exit 0\nfi\n\nui_choose_mode\n\n# 2) إذن تثبيت حزم النظام الناقصة\nMISSING=$(detect_missing_system_pkgs)\nif [[ -n \"$MISSING\" ]]; then\n  if ui_confirm \"1/5 - إذن تثبيت حزم النظام\" \\\n    \"يحتاج النظام إلى تثبيت حزم لينكس التالية:\\n• $MISSING\\n\\nهل تسمح بتنزيلها وتثبيتها الآن (يتطلب صلاحيات sudo)؟\" \\\n    \"نعم، ثبّت الحزم\" \"تخطي\"; then\n    install_system_pkgs \"$MISSING\"\n  else\n    ui_info \"تنبيه\" \"تم تخطي تثبيت حزم النظام. قد تتوقف بعض الميزات إذا كانت الحزم غير موجودة.\"\n  fi\nfi\n\n# 3) إذن تنزيل ملفات المشروع\nif ui_confirm \"2/5 - إذن تنزيل المشروع\" \\\n  \"هل تسمح بتنزيل ملفات المشروع من:\\n$REPO_URL\\nإلى المجلد:\\n$APP_DIR ؟\" \\\n  \"نعم، نزّل المشروع\" \"إلغاء التثبيت\"; then\n  download_project\nelse\n  ui_info \"تم الإلغاء\" \"لا يمكن المتابعة بدون ملفات المشروع.\"\n  exit 0\nfi\n\n# 4) إذن تثبيت مكتبات بايثون (requirements)\nif ui_confirm \"3/5 - إذن تنزيل وتثبيت مكتبات بايثون\" \\\n  \"سيتم إنشاء بيئة بايثون افتراضية في:\\n$VENV_DIR\\n\\nوتنزيل المكتبات المطلوبة:\\n• faster-whisper\\n• SpeechRecognition\\n• pyaudio\\n• numpy\\n• piper-tts\\n\\nهل تسمح بتنزيلها وتثبيتها الآن؟\" \\\n  \"نعم، ثبّت المكتبات\" \"تخطي\"; then\n  install_python_requirements\nelse\n  ui_info \"تنبيه\" \"تم تخطي تثبيت مكتبات بايثون.\"\nfi\n\n# 5) إذن تنزيل نموذج الصوت العربي (Piper Voice)\nif [[ -x \"${APP_DIR}/setup_voice.sh\" ]]; then\n  if ui_confirm \"4/5 - إذن تنزيل الصوت العربي (TTS)\" \\\n    \"هل تسمح بتنزيل نموذج الصوت العربي (ar_JO-kareem-medium) وتجربة النطق عبر setup_voice.sh؟\" \\\n    \"نعم، نزّل الصوت\" \"تخطي\"; then\n    (cd \"$APP_DIR\" && bash ./setup_voice.sh)\n  fi\nfi\n\n# 6) إذن تثبيت/تشغيل Ollama ونموذج الذكاء الاصطناعي\nif ! command -v ollama >/dev/null 2>&1; then\n  if ui_confirm \"5/5 - إذن تنزيل Ollama والنموذج اللغوي\" \\\n    \"أداة Ollama غير مثبتة على جهازك.\\nهل تسمح بتنزيل وتثبيت Ollama وتحميل نموذج qwen2.5:3b؟\" \\\n    \"نعم، ثبّت Ollama\" \"تخطي\"; then\n    curl -fsSL https://ollama.com/install.sh | sh\n    ollama serve >/dev/null 2>&1 &\n    sleep 3\n    ollama pull qwen2.5:3b\n  fi\nfi\n\n# 7) إذن تفعيل التشغيل التلقائي\nif [[ -x \"${APP_DIR}/install_autostart.sh\" ]]; then\n  if ui_confirm \"التشغيل التلقائي (systemd)\" \\\n    \"هل تريد تفعيل تشغيل Sound OS تلقائياً عند بدء تشغيل النظام؟\" \\\n    \"نعم، فعّل التشغيل التلقائي\" \"لا، سأشغله يدوياً\"; then\n    ENABLE_AUTOSTART=\"yes\"\n    (cd \"$APP_DIR\" && bash ./install_autostart.sh --boot)\n  fi\nfi\n\n# النهاية\nui_info \"اكتمل الإعداد\" \\\n  \"تم إعداد $APP_NAME (الوضع: $MODE) في:\\n$APP_DIR\\n\\nيمكنك تشغيل المساعد في أي وقت بالأمر:\\n${APP_DIR}/run_main.sh\\nأو الواجهة الرسومية:\\n${APP_DIR}/gui.sh\"";

    async function triggerDownload() {
      let scriptText = WIZARD_SCRIPT_TEMPLATE;
      try {
        const res = await fetch("sound_os_setup_wizard.sh", { cache: "no-store" });
        if (res.ok) scriptText = await res.text();
      } catch (_) {}

      const blob = new Blob([scriptText], { type: "application/x-sh;charset=utf-8" });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "sound_os_setup_wizard.sh";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      document.getElementById("modalPkgName").textContent = "معالج التثبيت التفاعلي (يستأذنك قبل كل خطوة · v1.5)";
      document.getElementById("downloadModal").classList.remove("hidden");
    }

    function copyInstallCommand() {
      const cmd = "cd ~/Downloads && chmod +x sound_os_setup_wizard.sh && ./sound_os_setup_wizard.sh";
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
          document.getElementById("downloadBtnLabel").textContent = "تنزيل مثبت Kernal v1.5 (.sh)";
          document.getElementById("terminalBlock").textContent = "cd ~/Downloads\nchmod +x sound_os_setup_wizard.sh\n./sound_os_setup_wizard.sh";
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
