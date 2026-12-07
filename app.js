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

    function triggerDownload() {
      const a = document.createElement("a");
      a.href = "downloads/sound_os_setup_wizard.sh";
      a.download = "sound_os_setup_wizard.sh";
      document.body.appendChild(a);
      a.click();
      a.remove();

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