import { useRef, useState, type DragEvent } from "react"
import { motion } from "motion/react"
import {
  ArrowDown,
  ArrowRight,
  AudioLines,
  AudioWaveform,
  Check,
  CheckCircle2,
  Clipboard,
  CloudUpload,
  Code2,
  Download,
  FileAudio,
  Github,
  Languages,
  LoaderCircle,
  Menu,
  Mic2,
  Network,
  Play,
  RotateCcw,
  Server,
  ShieldCheck,
  Sparkles,
  Volume2,
  X,
  XCircle,
  Zap,
} from "lucide-react"

type TranslationResult = {
  arabic_text: string
  english_translation: string
  audio_url: string
}

type RequestState = "idle" | "loading" | "success" | "error"

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "")

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const SectionLabel = ({
  icon: Icon,
  children,
}: {
  icon: React.ElementType
  children: React.ReactNode
}) => (
  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/8 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-300">
    <Icon className="h-3.5 w-3.5" />
    {children}
  </div>
)

const WaveformVisual = () => {
  const bars = [
    18, 30, 48, 66, 38, 76, 54, 92, 62, 42, 74, 100, 68, 44, 82, 58, 88, 50, 34,
    72, 48, 90, 64, 40, 76, 54, 28, 46, 34, 18,
  ]

  return (
    <div
      className="flex h-24 items-center justify-center gap-1"
      aria-hidden="true"
    >
      {bars.map((height, index) => (
        <motion.span
          key={index}
          className="w-1 rounded-full bg-gradient-to-t from-violet-500 to-cyan-300 md:w-1.5"
          style={{ height: `${height}%` }}
          animate={{ scaleY: [0.55, 1, 0.55] }}
          transition={{
            duration: 1.4,
            delay: index * 0.045,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  )
}

const Brand = () => (
  <a href="#top" className="flex items-center gap-3" aria-label="ASTRA home">
    <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-violet-600 shadow-lg shadow-cyan-500/20">
      <AudioLines className="h-5 w-5 text-white" />
      <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[#060b1e] bg-cyan-300" />
    </div>
    <div>
      <p className="text-base font-bold tracking-[0.14em] text-white">ASTRA</p>
      <p className="text-[9px] font-medium uppercase tracking-[0.17em] text-slate-500">
        Arabic Speech AI
      </p>
    </div>
  </a>
)

const Header = () => {
  const [open, setOpen] = useState(false)
  const links = [
    ["Demo", "#demo"],
    ["How it works", "#how-it-works"],
    ["Architecture", "#architecture"],
    ["Technology", "#technology"],
  ]

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/8 bg-[#060b1e]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Brand />
        <nav
          className="hidden items-center gap-8 lg:flex"
          aria-label="Main navigation"
        >
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="text-sm font-medium text-slate-400 transition-colors hover:text-white"
            >
              {label}
            </a>
          ))}
        </nav>
        <a
          href="#demo"
          className="hidden items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#070d22] transition hover:bg-cyan-100 sm:flex"
        >
          Try the demo
          <ArrowRight className="h-4 w-4" />
        </a>
        <button
          className="rounded-lg border border-white/10 p-2.5 text-white sm:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-white/8 bg-[#080e24] px-5 py-4 sm:hidden">
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="block border-b border-white/5 py-3 text-sm text-slate-300 last:border-0"
            >
              {label}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}

const Hero = () => {
  const pipeline = [
    {
      icon: Mic2,
      label: "Arabic audio",
      iconClass: "bg-cyan-400/10 text-cyan-300",
    },
    {
      icon: AudioWaveform,
      label: "Recognition",
      iconClass: "bg-blue-400/10 text-blue-300",
    },
    {
      icon: Languages,
      label: "Translation",
      iconClass: "bg-violet-400/10 text-violet-300",
    },
    {
      icon: Volume2,
      label: "English speech",
      iconClass: "bg-pink-400/10 text-pink-300",
    },
  ]

  return (
    <section
      id="top"
      className="relative overflow-hidden px-5 pb-24 pt-36 sm:px-8 lg:pb-32 lg:pt-44"
    >
      <div className="hero-grid absolute inset-0 opacity-40" />
      <div className="absolute left-[10%] top-28 h-80 w-80 rounded-full bg-blue-600/15 blur-[110px]" />
      <div className="absolute right-[5%] top-32 h-96 w-96 rounded-full bg-violet-600/15 blur-[120px]" />
      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/8 px-4 py-2 text-xs font-semibold text-violet-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            One intelligent pipeline. Two languages. Natural speech.
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="text-balance text-5xl font-bold leading-[1.04] tracking-[-0.045em] text-white sm:text-6xl lg:text-[76px]"
          >
            Arabic Speech
            <span className="block bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
              Translation System
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-slate-400"
          >
            Transform Arabic speech into English text and natural-sounding
            English audio using an end-to-end AI pipeline.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24 }}
            className="mt-9 flex flex-col justify-center gap-3 sm:flex-row"
          >
            <a
              href="#demo"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3.5 text-sm font-bold text-[#061024] shadow-xl shadow-cyan-500/15 transition hover:-translate-y-0.5 hover:shadow-cyan-500/25"
            >
              Try Demo
              <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
            </a>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:border-white/25 hover:bg-white/8"
            >
              Explore How It Works
              <Play className="h-3.5 w-3.5 fill-current" />
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.7 }}
          className="glass-card relative mx-auto mt-16 max-w-5xl overflow-hidden rounded-3xl p-4 sm:p-7"
        >
          <div className="absolute inset-x-24 top-1/2 hidden h-px bg-gradient-to-r from-cyan-400/0 via-cyan-400/50 to-violet-400/0 md:block" />
          <WaveformVisual />
          <div className="relative mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            {pipeline.map(({ icon: Icon, label, iconClass }, index) => (
              <div
                key={label}
                className="flex items-center gap-3 rounded-2xl border border-white/8 bg-[#0b122b]/90 p-3.5"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                    Stage {index + 1}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-200">
                    {label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

const CopyButton = ({ value, label }: { value: string; label: string }) => {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(value)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-1.5 rounded-lg border border-white/8 bg-white/4 px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-white/8 hover:text-white"
      aria-label={`Copy ${label}`}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-300" />
      ) : (
        <Clipboard className="h-3.5 w-3.5" />
      )}
      {copied ? "Copied" : "Copy"}
    </button>
  )
}

const ResultSkeleton = () => (
  <div className="space-y-3" aria-label="Processing audio">
    {[92, 75, 84].map((width) => (
      <div
        key={width}
        className="h-3 animate-pulse rounded-full bg-white/8"
        style={{ width: `${width}%` }}
      />
    ))}
  </div>
)

const DemoSection = () => {
  const [file, setFile] = useState<File | null>(null)
  const [dragging, setDragging] = useState(false)
  const [status, setStatus] = useState<RequestState>("idle")
  const [result, setResult] = useState<TranslationResult | null>(null)
  const [error, setError] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  const audioId = result?.audio_url
    ? result.audio_url.split("?")[0].split("/").pop()
    : null
  const audioSrc = audioId
    ? `${API_BASE_URL}/audio/${encodeURIComponent(audioId)}`
    : ""

  const chooseFile = (candidate?: File) => {
    if (!candidate) return
    const extension = candidate.name.split(".").pop()?.toLowerCase()
    if (!extension || !["wav", "mp3", "m4a"].includes(extension)) {
      setError("Please choose a WAV, MP3, or M4A audio file.")
      setStatus("error")
      return
    }
    setFile(candidate)
    setResult(null)
    setError("")
    setStatus("idle")
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    chooseFile(event.dataTransfer.files[0])
  }

  const reset = () => {
    if (status === "loading") return
    setFile(null)
    setResult(null)
    setError("")
    setStatus("idle")
    if (inputRef.current) inputRef.current.value = ""
  }

  const translate = async () => {
    if (!file || status === "loading") return
    setStatus("loading")
    setError("")
    setResult(null)

    const formData = new FormData()
    formData.append("file", file)

    try {
      const response = await fetch(`${API_BASE_URL}/translate-audio`, {
        method: "POST",
        body: formData,
      })
      const data = await response.json().catch(() => null)
      if (!response.ok) {
        const detail =
          typeof data?.detail === "string"
            ? data.detail
            : "The translation service could not process this file."
        throw new Error(detail)
      }
      if (
        !data ||
        typeof data.arabic_text !== "string" ||
        typeof data.english_translation !== "string" ||
        typeof data.audio_url !== "string" ||
        !data.audio_url.split("?")[0].split("/").pop()
      ) {
        throw new Error("The server returned an incomplete response.")
      }
      setResult(data as TranslationResult)
      setStatus("success")
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to reach the translation service.",
      )
      setStatus("error")
    }
  }

  return (
    <section id="demo" className="relative scroll-mt-20 px-5 py-24 sm:px-8">
      <div className="absolute inset-x-0 top-1/3 h-80 bg-blue-600/5 blur-[100px]" />
      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <SectionLabel icon={Zap}>Live translation demo</SectionLabel>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Hear the pipeline in action
          </h2>
          <p className="mt-5 leading-7 text-slate-400">
            Upload an Arabic recording and the FastAPI service will transcribe,
            translate, and synthesize it into English speech.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[0.86fr_1.14fr]">
          <div className="glass-card rounded-3xl p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-300">
                  Input
                </p>
                <h3 className="mt-1 text-xl font-bold text-white">
                  Upload Arabic audio
                </h3>
              </div>
              <span className="rounded-lg border border-white/8 bg-white/4 px-2.5 py-1.5 font-mono text-[10px] text-slate-500">
                WAV · MP3 · M4A
              </span>
            </div>

            {!file ? (
              <div
                onDragOver={(event) => {
                  event.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => inputRef.current?.click()}
                className={`group flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-7 text-center transition ${
                  dragging
                    ? "border-cyan-300 bg-cyan-400/10"
                    : "border-white/15 bg-[#080f27]/75 hover:border-cyan-400/40 hover:bg-cyan-400/5"
                }`}
              >
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-300/15 bg-cyan-400/10 text-cyan-300 transition group-hover:scale-105">
                  <CloudUpload className="h-7 w-7" />
                </div>
                <p className="font-semibold text-white">
                  Drop your Arabic audio here
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  or click to browse from your device
                </p>
                <span className="mt-5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-[#091027]">
                  Browse Files
                </span>
                <input
                  ref={inputRef}
                  type="file"
                  accept=".wav,.mp3,.m4a,audio/wav,audio/mpeg,audio/mp4"
                  className="hidden"
                  onChange={(event) => chooseFile(event.target.files?.[0])}
                />
              </div>
            ) : (
              <div className="flex min-h-64 flex-col justify-between rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cyan-400/12 text-cyan-300">
                    <FileAudio className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {file.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                  <button
                    onClick={reset}
                    disabled={status === "loading"}
                    className="rounded-lg p-2 text-slate-500 transition hover:bg-white/8 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Remove audio file"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="my-6 rounded-xl border border-white/6 bg-[#080f27]/70 px-4">
                  <WaveformVisual />
                </div>
                <button
                  onClick={() => inputRef.current?.click()}
                  disabled={status === "loading"}
                  className="flex items-center justify-center gap-2 text-xs font-semibold text-cyan-300 transition hover:text-cyan-200 disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Replace audio
                </button>
                <input
                  ref={inputRef}
                  type="file"
                  accept=".wav,.mp3,.m4a,audio/wav,audio/mpeg,audio/mp4"
                  className="hidden"
                  onChange={(event) => chooseFile(event.target.files?.[0])}
                />
              </div>
            )}

            <button
              onClick={translate}
              disabled={!file || status === "loading"}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-3.5 text-sm font-bold text-[#061024] shadow-lg shadow-cyan-500/10 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {status === "loading" ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Processing AI pipeline...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Translate Audio
                </>
              )}
            </button>
          </div>

          <div className="glass-card rounded-3xl p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
                  AI output
                </p>
                <h3 className="mt-1 text-xl font-bold text-white">
                  Translation results
                </h3>
              </div>
              <div
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider ${
                  status === "success"
                    ? "border-emerald-400/20 bg-emerald-400/8 text-emerald-300"
                    : status === "error"
                      ? "border-red-400/20 bg-red-400/8 text-red-300"
                      : status === "loading"
                        ? "border-cyan-400/20 bg-cyan-400/8 text-cyan-300"
                        : "border-white/8 bg-white/4 text-slate-500"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {status}
              </div>
            </div>

            {status === "idle" && (
              <div className="flex min-h-[450px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#080f27]/55 p-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-400/8 text-violet-300">
                  <Languages className="h-7 w-7" />
                </div>
                <h4 className="mt-5 font-semibold text-white">
                  Your translation will appear here
                </h4>
                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Upload an Arabic audio file, then select “Translate Audio” to
                  start the complete AI pipeline.
                </p>
              </div>
            )}

            {status === "loading" && (
              <div className="space-y-3">
                {[
                  ["Transcribing Arabic speech", "Whisper Small + LoRA"],
                  ["Translating to English", "NLLB-200"],
                  ["Generating English audio", "MMS-TTS"],
                ].map(([label, model], index) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-white/8 bg-[#080f27]/75 p-5"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-200">
                          {label}
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-slate-600">
                          {model}
                        </p>
                      </div>
                      <LoaderCircle
                        className="h-4 w-4 animate-spin text-cyan-300"
                        style={{ animationDelay: `${index * 200}ms` }}
                      />
                    </div>
                    <ResultSkeleton />
                  </div>
                ))}
              </div>
            )}

            {status === "error" && (
              <div className="flex min-h-[450px] flex-col items-center justify-center rounded-2xl border border-red-400/15 bg-red-400/5 p-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-400/10 text-red-300">
                  <XCircle className="h-7 w-7" />
                </div>
                <h4 className="mt-5 font-semibold text-white">
                  Translation failed
                </h4>
                <p className="mt-2 max-w-sm text-sm leading-6 text-red-200/65">
                  {error}
                </p>
                {file && (
                  <button
                    onClick={translate}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl border border-red-300/20 bg-red-300/8 px-4 py-2.5 text-xs font-semibold text-red-200 transition hover:bg-red-300/15"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Try again
                  </button>
                )}
              </div>
            )}

            {status === "success" && result && (
              <div className="space-y-3">
                <div className="rounded-2xl border border-cyan-400/15 bg-cyan-400/5 p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-300">
                        <Mic2 className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">
                          Arabic Transcription
                        </p>
                        <p className="text-[10px] text-slate-600">
                          Whisper Small + LoRA
                        </p>
                      </div>
                    </div>
                    <CopyButton
                      value={result.arabic_text}
                      label="Arabic transcription"
                    />
                  </div>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="text-right text-lg leading-9 text-slate-200"
                  >
                    {result.arabic_text}
                  </p>
                </div>

                <div className="rounded-2xl border border-violet-400/15 bg-violet-400/5 p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-400/10 text-violet-300">
                        <Languages className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">
                          English Translation
                        </p>
                        <p className="text-[10px] text-slate-600">NLLB-200</p>
                      </div>
                    </div>
                    <CopyButton
                      value={result.english_translation}
                      label="English translation"
                    />
                  </div>
                  <p
                    dir="ltr"
                    lang="en"
                    className="text-left text-base leading-7 text-slate-200"
                  >
                    {result.english_translation}
                  </p>
                </div>

                <div className="rounded-2xl border border-pink-400/15 bg-pink-400/5 p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-pink-400/10 text-pink-300">
                      <Volume2 className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Generated English Audio
                      </p>
                      <p className="text-[10px] text-slate-600">MMS-TTS</p>
                    </div>
                  </div>
                  <audio
                    controls
                    src={audioSrc}
                    className="audio-player w-full"
                    preload="metadata"
                  />
                  <a
                    href={audioSrc}
                    download={audioId || "translated-audio.wav"}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download WAV
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
        <p className="mt-5 text-center font-mono text-[10px] text-slate-700">
          API endpoint: {API_BASE_URL}/translate-audio
        </p>
      </div>
    </section>
  )
}

const HowItWorks = () => {
  const steps = [
    {
      icon: FileAudio,
      number: "01",
      title: "Audio Input",
      model: "WAV · MP3 · M4A",
      text: "Upload a clear Arabic speech recording through the secure browser interface.",
      iconClass: "border-cyan-400/15 bg-cyan-400/10 text-cyan-300",
      modelClass: "text-cyan-300",
    },
    {
      icon: AudioWaveform,
      number: "02",
      title: "Speech Recognition",
      model: "Whisper Small + LoRA / PEFT",
      text: "A fine-tuned recognition model converts spoken Arabic into accurate Arabic text.",
      iconClass: "border-blue-400/15 bg-blue-400/10 text-blue-300",
      modelClass: "text-blue-300",
    },
    {
      icon: Languages,
      number: "03",
      title: "Machine Translation",
      model: "NLLB-200 Distilled 600M",
      text: "The recognized Arabic text is translated into fluent, context-aware English.",
      iconClass: "border-violet-400/15 bg-violet-400/10 text-violet-300",
      modelClass: "text-violet-300",
    },
    {
      icon: Volume2,
      number: "04",
      title: "Text-to-Speech",
      model: "Facebook MMS-TTS English",
      text: "The English translation becomes natural-sounding audio ready to play or download.",
      iconClass: "border-pink-400/15 bg-pink-400/10 text-pink-300",
      modelClass: "text-pink-300",
    },
  ]

  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-y border-white/6 bg-white/[0.015] px-5 py-24 sm:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <SectionLabel icon={Network}>How it works</SectionLabel>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Four models. One seamless experience.
          </h2>
          <p className="mt-5 leading-7 text-slate-400">
            Each stage is optimized for a specific task, orchestrated by FastAPI
            as one complete speech-to-speech workflow.
          </p>
        </div>
        <div className="relative mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="absolute left-[10%] right-[10%] top-10 hidden h-px bg-gradient-to-r from-cyan-400/30 via-violet-400/30 to-pink-400/30 xl:block" />
          {steps.map(
            ({
              icon: Icon,
              number,
              title,
              model,
              text,
              iconClass,
              modelClass,
            }) => (
              <motion.article
                key={number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                className="glass-card relative rounded-2xl p-6"
              >
                <div className="mb-7 flex items-center justify-between">
                  <div
                    className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-xl border ${iconClass}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-700">
                    {number}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white">{title}</h3>
                <p className={`mt-2 font-mono text-[10px] ${modelClass}`}>
                  {model}
                </p>
                <p className="mt-4 text-sm leading-6 text-slate-500">{text}</p>
              </motion.article>
            ),
          )}
        </div>
        <div className="mt-8 overflow-x-auto rounded-2xl border border-white/8 bg-[#080f27]/75 p-4">
          <div className="flex min-w-[760px] items-center justify-center gap-3">
            {[
              "Arabic Audio",
              "Whisper + LoRA",
              "Arabic Text",
              "NLLB-200",
              "English Text",
              "MMS-TTS",
              "English Audio",
            ].map((item, index, items) => (
              <div key={item} className="contents">
                <span
                  className={`rounded-lg px-3 py-2 font-mono text-[10px] ${
                    index % 2 === 0
                      ? "border border-cyan-400/15 bg-cyan-400/7 text-cyan-200"
                      : "border border-violet-400/15 bg-violet-400/7 text-violet-200"
                  }`}
                >
                  {item}
                </span>
                {index < items.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-700" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const Architecture = () => (
  <section id="architecture" className="scroll-mt-20 px-5 py-24 sm:px-8">
    <div className="mx-auto max-w-7xl">
      <div className="mx-auto max-w-2xl text-center">
        <SectionLabel icon={Code2}>System architecture</SectionLabel>
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
          Built for real API integration
        </h2>
        <p className="mt-5 leading-7 text-slate-400">
          The frontend communicates with exactly two FastAPI routes while the
          backend owns the complete AI inference pipeline.
        </p>
      </div>

      <div className="mt-14 grid items-stretch gap-5 lg:grid-cols-[1fr_180px_1fr]">
        <div className="glass-card rounded-3xl p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-white">Frontend</p>
              <p className="font-mono text-[10px] text-slate-600">
                React + Vite
              </p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {[
              [CloudUpload, "Audio upload"],
              [Languages, "Translation results"],
              [Volume2, "Audio player"],
            ].map(([Icon, label]) => {
              const ItemIcon = Icon as React.ElementType
              return (
                <div
                  key={label as string}
                  className="rounded-xl border border-cyan-400/10 bg-cyan-400/5 p-4 text-center"
                >
                  <ItemIcon className="mx-auto h-4 w-4 text-cyan-300" />
                  <p className="mt-2 text-xs font-medium text-slate-300">
                    {label as string}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex flex-row items-center justify-center gap-3 lg:flex-col">
          <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/8 px-3 py-2 text-center font-mono text-[10px] text-cyan-200">
            POST
            <span className="block text-white">/translate-audio</span>
          </div>
          <ArrowRight className="h-5 w-5 text-cyan-400 lg:hidden" />
          <ArrowDown className="hidden h-5 w-5 text-cyan-400 lg:block lg:-rotate-90" />
          <div className="rounded-xl border border-violet-400/20 bg-violet-400/8 px-3 py-2 text-center font-mono text-[10px] text-violet-200">
            GET
            <span className="block text-white">/audio/{"{audio_id}"}</span>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-400/10 text-violet-300">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-white">FastAPI Backend</p>
              <p className="font-mono text-[10px] text-slate-600">
                AI orchestration + storage
              </p>
            </div>
          </div>
          <div className="space-y-2">
            {[
              ["01", "Whisper Small + LoRA", "Speech recognition"],
              ["02", "NLLB-200", "Machine translation"],
              ["03", "MMS-TTS", "Speech generation"],
              ["04", "WAV Storage", "Generated audio"],
            ].map(([number, title, caption]) => (
              <div
                key={number}
                className="flex items-center gap-3 rounded-xl border border-white/7 bg-white/[0.025] p-3"
              >
                <span className="font-mono text-[10px] text-violet-300">
                  {number}
                </span>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-200">
                    {title}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-600">{caption}</p>
                </div>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-white/8 bg-white/[0.025] p-5">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            [
              "1–2",
              "Upload & process",
              "The browser sends multipart form data using the file parameter.",
            ],
            [
              "3–4",
              "Return & extract",
              "The response returns text fields and audio_url; the filename is extracted.",
            ],
            [
              "5–6",
              "Retrieve audio",
              "The browser requests /audio/{audio_id} using the filename only.",
            ],
          ].map(([number, title, text]) => (
            <div key={number} className="flex gap-3">
              <span className="font-mono text-xs font-bold text-cyan-300">
                {number}
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-200">{title}</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
)

const TechnologyAndFeatures = () => {
  const technologies = [
    "Python",
    "FastAPI",
    "PyTorch",
    "Hugging Face",
    "Whisper Small",
    "LoRA / PEFT",
    "NLLB-200",
    "MMS-TTS",
    "Librosa",
    "NumPy",
    "SoundFile",
  ]
  const features = [
    [Mic2, "Arabic Speech Recognition"],
    [Sparkles, "Fine-tuned Whisper Model"],
    [Languages, "Arabic-to-English Translation"],
    [Volume2, "English Speech Generation"],
    [Network, "End-to-End AI Pipeline"],
    [Server, "REST API Integration"],
    [Download, "Audio Generation & Retrieval"],
    [ShieldCheck, "Clear Error Handling"],
  ]

  return (
    <section
      id="technology"
      className="scroll-mt-20 border-t border-white/6 bg-white/[0.015] px-5 py-24 sm:px-8"
    >
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionLabel icon={Code2}>Technology stack</SectionLabel>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Proven tools. Specialized models.
          </h2>
          <p className="mt-4 max-w-xl leading-7 text-slate-400">
            An open-source AI stack selected for accurate speech recognition,
            multilingual translation, and natural speech synthesis.
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            {technologies.map((technology, index) => (
              <span
                key={technology}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                  index < 4
                    ? "border-cyan-400/15 bg-cyan-400/7 text-cyan-200"
                    : "border-white/8 bg-white/4 text-slate-300"
                }`}
              >
                {technology}
              </span>
            ))}
          </div>
        </div>
        <div>
          <SectionLabel icon={Sparkles}>Product features</SectionLabel>
          <div className="grid gap-3 sm:grid-cols-2">
            {features.map(([Icon, label]) => {
              const FeatureIcon = Icon as React.ElementType
              return (
                <div
                  key={label as string}
                  className="glass-card flex items-center gap-3 rounded-xl p-4"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-400/10 text-violet-300">
                    <FeatureIcon className="h-4 w-4" />
                  </span>
                  <p className="text-xs font-semibold text-slate-200">
                    {label as string}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

const Footer = () => (
  <footer className="border-t border-white/8 px-5 py-10 sm:px-8">
    <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
      <div>
        <Brand />
        <p className="mt-4 max-w-md text-sm leading-6 text-slate-600">
          An AI-powered system for translating Arabic speech into English text
          and natural-sounding English audio.
        </p>
      </div>
      <div className="flex flex-col gap-4 md:items-end">
        <div className="flex items-center gap-5">
          <a
            href="#"
            className="flex items-center gap-2 text-xs font-medium text-slate-500 transition hover:text-white"
          >
            <Github className="h-4 w-4" />
            GitHub Repository
          </a>
          <span className="text-xs text-slate-700">Developer Name</span>
        </div>
        <p className="text-[10px] text-slate-700">
          © {new Date().getFullYear()} Arabic Speech Translation System. All
          rights reserved.
        </p>
      </div>
    </div>
  </footer>
)

export default function App() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#060b1e] text-slate-200 selection:bg-cyan-300 selection:text-[#060b1e]">
      <Header />
      <main>
        <Hero />
        <DemoSection />
        <HowItWorks />
        <Architecture />
        <TechnologyAndFeatures />
      </main>
      <Footer />
    </div>
  )
}
