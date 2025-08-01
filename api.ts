import {convertErrorMessage} from './utils/convertErrorMessage';

const CLOUDFLARE_ACCOUNT_ID = '716ffb7fb951228b8b21c917c200af6b';
const CLOUDFLARE_API_TOKEN = 'gcXFaAvMmD4F4a2oAIxQK89go2H4VzPfi0UFD41s';
const CLOUDFLARE_WHISPER_URL = `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/openai/whisper`;

export async function transcribeAudio(audioData: number[]): Promise<string> {
  if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_API_TOKEN) {
    throw new Error('Cloudflare credentials are not set.');
  }

  const response = await fetch(CLOUDFLARE_WHISPER_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({audio: audioData}),
  });

  const responseJson = await response.json();

  if (!response.ok) {
    const errorMessage =
      convertErrorMessage(responseJson?.errors?.[0]?.message) ||
      `${response.status}`;
    throw new Error(errorMessage);
  }

  return responseJson.result?.text ?? '';
}
