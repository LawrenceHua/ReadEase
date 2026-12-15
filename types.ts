export interface SentenceData {
  id: string;
  text: string;
  relevanceScore: number; // 0 to 100
}

export interface AnalysisResult {
  sentences: SentenceData[];
  summary: string;
  mode: 'local';
  modeNote: string;
}

export const INITIAL_MODE_NOTE = "Local client-side mode (no API key required)";

export interface AppState {
  rawText: string;
  sentences: SentenceData[];
  summary: string;
  isBoldingEnabled: boolean;
  isFilteringEnabled: boolean;
  filterThreshold: number; // 0 to 100
  isAnalyzing: boolean;
  error: string | null;
}

export const INITIAL_SUMMARY = "AI is transforming healthcare, transportation, and education, bringing both opportunities like improved diagnosis and efficiency, and challenges such as ethical concerns and job displacement. Future governance is key to balancing innovation with societal responsibility.";

export const INITIAL_SENTENCES: SentenceData[] = [
  { id: '1', text: "Artificial Intelligence (AI) is rapidly transforming the landscape of modern technology.", relevanceScore: 100 },
  { id: '2', text: "While many fear the displacement of jobs, others argue that it will create new opportunities that we cannot yet foresee.", relevanceScore: 80 },
  { id: '3', text: "One of the most significant impacts of AI is in the field of healthcare.", relevanceScore: 95 },
  { id: '4', text: "Algorithms can now detect diseases like cancer with greater accuracy than human doctors in some cases.", relevanceScore: 85 },
  { id: '5', text: "This leads to earlier diagnosis and better treatment outcomes for patients.", relevanceScore: 85 },
  { id: '6', text: "However, the integration of AI into medical practice raises ethical questions about data privacy and the potential for algorithmic bias.", relevanceScore: 70 },
  { id: '7', text: "In the realm of transportation, autonomous vehicles are no longer science fiction.", relevanceScore: 60 },
  { id: '8', text: "Companies are racing to develop self-driving cars that promise to reduce traffic accidents caused by human error.", relevanceScore: 55 },
  { id: '9', text: "Yet, regulatory hurdles and public skepticism remain significant barriers to widespread adoption.", relevanceScore: 45 },
  { id: '10', text: "Education is another sector ripe for disruption.", relevanceScore: 75 },
  { id: '11', text: "AI-powered tutoring systems can adapt to individual student learning styles, providing personalized support that a single teacher in a classroom of thirty cannot.", relevanceScore: 65 },
  { id: '12', text: "Critics worry, however, that over-reliance on technology might erode essential critical thinking skills.", relevanceScore: 35 },
  { id: '13', text: "Ultimately, the future of AI depends on how we choose to govern it.", relevanceScore: 90 },
  { id: '14', text: "It is not merely a technological challenge, but a societal one.", relevanceScore: 85 },
  { id: '15', text: "We must balance innovation with responsibility to ensure that the benefits of AI are shared by all.", relevanceScore: 100 }
];

export const DEMO_TEXT = INITIAL_SENTENCES.map(s => s.text).join(' ');