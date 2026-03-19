export interface GeneratedApp {
  appName: string;
  appCode: string;
  aso: {
    title: string;
    shortDescription: string;
    fullDescription: string;
    keywords: string[];
  };
}

export async function generateAppCode(prompt: string): Promise<GeneratedApp> {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to generate code.");
  }

  return response.json() as Promise<GeneratedApp>;
}
