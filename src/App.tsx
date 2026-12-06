import { useState } from "react";
import {
  INITIAL_FORM_STATE,
  type ChatMessage,
  type FittingFormState,
  type ParsedRecommendation,
} from "./types/fitting";
import { buildFittingSubmissionMessage } from "./utils/fittingPrompt";
import { parseRecommendationResponse } from "./utils/parseRecommendation";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { QuestionnaireScreen } from "./components/QuestionnaireScreen";
import { LaunchMonitorScreen } from "./components/LaunchMonitorScreen";
import { ResultsScreen } from "./components/ResultsScreen";

type AppScreen = "welcome" | "questions" | "launch-monitor" | "results";

function createMessageId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function sendFittingChatRequest(
  messages: ChatMessage[]
): Promise<string> {
  const response = await fetch("/api/fitting/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: messages.map((m) => ({ role: m.role, text: m.text })),
    }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    reply?: string;
    error?: string;
  };

  if (!response.ok || !data.reply) {
    throw new Error(
      data.error || "Unable to reach the fitting assistant right now."
    );
  }

  return data.reply;
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>("welcome");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [form, setForm] = useState<FittingFormState>(INITIAL_FORM_STATE);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [recommendation, setRecommendation] =
    useState<ParsedRecommendation | null>(null);
  const [finalSummary, setFinalSummary] = useState<string | null>(null);
  const [isEditingFromResults, setIsEditingFromResults] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleChangeForm = (patch: Partial<FittingFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const handleStartFitting = () => {
    setErrorMessage(null);
    setQuestionIndex(0);
    setScreen("questions");
  };

  const handleQuestionNext = () => {
    if (questionIndex < 5) {
      setQuestionIndex((prev) => prev + 1);
    } else {
      setErrorMessage(null);
      setScreen("launch-monitor");
    }
  };

  const handleQuestionBack = () => {
    if (questionIndex > 0) {
      setQuestionIndex((prev) => prev - 1);
    } else if (isEditingFromResults && messages.length > 0) {
      setIsEditingFromResults(false);
      setScreen("results");
    } else {
      setScreen("welcome");
    }
  };

  const handleSubmitProfile = async (skipOptional: boolean) => {
    const isUpdate = isEditingFromResults && messages.length > 0;
    const promptText = buildFittingSubmissionMessage(form, {
      skipOptional,
      isUpdate,
    });

    const userMessage: ChatMessage = {
      id: createMessageId(),
      role: "user",
      text: promptText,
      kind: isUpdate ? "form-update" : "form-submit",
      displayLabel: isUpdate
        ? "Updated fitting answers submitted"
        : "Fitting answers submitted",
    };

    const nextHistory = isUpdate ? [...messages, userMessage] : [userMessage];

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const reply = await sendFittingChatRequest(nextHistory);
      const modelMessage: ChatMessage = {
        id: createMessageId(),
        role: "model",
        text: reply,
        kind: "ai-reply",
      };

      const parsed = parseRecommendationResponse(reply);
      if (parsed.hasAllFourSections) {
        setRecommendation(parsed);
      }

      setMessages([...nextHistory, modelMessage]);
      setFinalSummary(null);
      setIsEditingFromResults(false);
      setScreen("results");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to build your recommendation right now.";
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendFollowUp = async (text: string) => {
    const userMessage: ChatMessage = {
      id: createMessageId(),
      role: "user",
      text,
      kind: "follow-up",
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const reply = await sendFittingChatRequest(nextHistory);
      const modelMessage: ChatMessage = {
        id: createMessageId(),
        role: "model",
        text: reply,
        kind: "ai-reply",
      };

      const parsed = parseRecommendationResponse(reply);
      if (parsed.hasAllFourSections) {
        setRecommendation(parsed);
      }

      setMessages([...nextHistory, modelMessage]);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to get a reply from the fitting assistant.";
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangeAnswer = () => {
    setErrorMessage(null);
    setIsEditingFromResults(true);
    setQuestionIndex(0);
    setScreen("questions");
  };

  const handleStartOver = () => {
    setForm(INITIAL_FORM_STATE);
    setMessages([]);
    setRecommendation(null);
    setFinalSummary(null);
    setIsEditingFromResults(false);
    setQuestionIndex(0);
    setErrorMessage(null);
    setScreen("welcome");
  };

  const handleFinish = async () => {
    const finishMessage: ChatMessage = {
      id: createMessageId(),
      role: "user",
      text: "I am ready to finish. Please give me your short final summary of my profile, recommended setup, and shortlist, and remind me to test before buying.",
      kind: "finish",
    };

    const nextHistory = [...messages, finishMessage];
    setMessages(nextHistory);
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const reply = await sendFittingChatRequest(nextHistory);
      const modelMessage: ChatMessage = {
        id: createMessageId(),
        role: "model",
        text: reply,
        kind: "ai-reply",
      };
      setFinalSummary(reply);
      setMessages([...nextHistory, modelMessage]);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to generate final summary right now.";
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7F5] text-[#14221B]">
      <header className="border-b border-[#0B2217] bg-[#113022] text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-8 px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={handleStartOver}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Driver Fit Assistant
          </button>

          {screen !== "welcome" && (
            <button
              type="button"
              onClick={handleStartOver}
              className="rounded-lg border border-white/25 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start over
            </button>
          )}
        </div>
      </header>

      <main className="px-4 py-8 sm:px-6 sm:py-12">
        {screen === "welcome" && <WelcomeScreen onStart={handleStartFitting} />}

        {screen === "questions" && (
          <QuestionnaireScreen
            stepIndex={questionIndex}
            form={form}
            isEditingFromResults={isEditingFromResults}
            onChangeForm={handleChangeForm}
            onNext={handleQuestionNext}
            onBack={handleQuestionBack}
          />
        )}

        {screen === "launch-monitor" && (
          <LaunchMonitorScreen
            form={form}
            isLoading={isLoading}
            errorMessage={errorMessage}
            onChangeForm={handleChangeForm}
            onBack={() => {
              setErrorMessage(null);
              setQuestionIndex(5);
              setScreen("questions");
            }}
            onSkip={() => handleSubmitProfile(true)}
            onSubmit={() => handleSubmitProfile(false)}
          />
        )}

        {screen === "results" && (
          <ResultsScreen
            form={form}
            recommendation={recommendation}
            messages={messages}
            finalSummary={finalSummary}
            isLoading={isLoading}
            errorMessage={errorMessage}
            onSendFollowUp={handleSendFollowUp}
            onChangeAnswer={handleChangeAnswer}
            onStartOver={handleStartOver}
            onFinish={handleFinish}
          />
        )}
      </main>
    </div>
  );
}
