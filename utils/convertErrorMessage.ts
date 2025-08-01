export const convertErrorMessage = (e: any) =>
  String(e).match(/AiError: (.+?) \(/)?.[1] || 'Error occured';
