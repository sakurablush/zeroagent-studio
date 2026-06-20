export { readLocalFile, readFileContent } from './fileReader'
export { scrapeWebPage, fetchUrl } from './webScraper'
export {
  listenForSpeech,
  speakText,
  runSpeechTool,
  isSpeechRecognitionAvailable,
  isSpeechSynthesisAvailable,
} from './speech'
export type { FileReadResult } from './fileReader'
export type { ScrapeResult } from './webScraper'
export type { SpeechMode, SpeechOptions } from './speech'
