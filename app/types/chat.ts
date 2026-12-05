/** A chat message as shown in the UI; passages are present only for streamed answers. */
export interface Message {
  id: string;
  sender: "user" | "assistant";
  text: string;
  citations?: string[];
  passages?: RetrievedPassage[];
  timestamp: string;
}

/** A document passage retrieved as evidence; score is the vector distance and may be absent. */
export interface RetrievedPassage {
  content: string;
  metadata: {
    source?: string;
    section?: string;
    [key: string]: unknown;
  };
  score?: number | null;
}

/** A saved session as listed in the sidebar. */
export interface ChatSessionSummary {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

/** Online/offline status of the API and AI service. */
export interface SystemHealth {
  apiStatus: "online" | "offline" | "checking";
  aiStatus: "online" | "offline" | "checking";
  uptime?: number;
}
