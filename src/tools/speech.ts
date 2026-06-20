export type SpeechMode = 'stt' | 'tts' | 'both'

export interface SpeechOptions {
  mode?: SpeechMode
  language?: string
  text?: string
}

type RecognitionResultList = {
  [index: number]: { [index: number]: { transcript: string } }
  length: number
}

interface RecognitionEvent extends Event {
  results: RecognitionResultList
}

interface RecognitionInstance extends EventTarget {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: RecognitionEvent) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

declare global {
  interface Window {
    SpeechRecognition?: new () => RecognitionInstance
    webkitSpeechRecognition?: new () => RecognitionInstance
  }
}

function getSpeechRecognition(): (new () => RecognitionInstance) | null {
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null
}

export function isSpeechRecognitionAvailable(): boolean {
  return getSpeechRecognition() !== null
}

export function isSpeechSynthesisAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function listenForSpeech(language = 'en-US', timeoutMs = 15000): Promise<string> {
  const SpeechRecognition = getSpeechRecognition()
  if (!SpeechRecognition) {
    throw new Error('Speech recognition is not supported in this browser')
  }

  return new Promise((resolve, reject) => {
    const recognition = new SpeechRecognition()
    recognition.lang = language
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    const timer = setTimeout(() => {
      recognition.stop()
      reject(new Error('Speech recognition timed out'))
    }, timeoutMs)

    recognition.onresult = (event) => {
      clearTimeout(timer)
      const transcript = event.results[0]?.[0]?.transcript ?? ''
      resolve(transcript)
    }

    recognition.onerror = () => {
      clearTimeout(timer)
      reject(new Error('Speech recognition failed'))
    }

    recognition.onend = () => clearTimeout(timer)
    recognition.start()
  })
}

export function speakText(text: string, language = 'en-US'): Promise<void> {
  if (!isSpeechSynthesisAvailable()) {
    throw new Error('Speech synthesis is not supported in this browser')
  }

  return new Promise((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = language
    utterance.onend = () => resolve()
    utterance.onerror = () => reject(new Error('Speech synthesis failed'))
    window.speechSynthesis.speak(utterance)
  })
}

export async function runSpeechTool(input: string, options: SpeechOptions = {}): Promise<string> {
  const mode = options.mode ?? 'stt'
  const language = options.language ?? 'en-US'
  const parts: string[] = []

  if (mode === 'stt' || mode === 'both') {
    parts.push(input.trim() || 'Listening... (speak now)')
    const transcript = await listenForSpeech(language)
    parts.push(`Transcript: ${transcript}`)
  }

  if (mode === 'tts' || mode === 'both') {
    const textToSpeak = options.text?.trim() || input.trim()
    if (!textToSpeak) throw new Error('No text provided for speech synthesis')
    await speakText(textToSpeak, language)
    parts.push(`Spoken: ${textToSpeak.slice(0, 500)}`)
  }

  return parts.join('\n\n')
}
