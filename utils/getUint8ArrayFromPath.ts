import RNFS from 'react-native-fs';

export const getUint8ArrayFromPath = async (
  filePath: string,
): Promise<Uint8Array> => {
  const base64 = await RNFS.readFile(filePath, 'base64');
  return Uint8Array.from(atob(base64), char => char.charCodeAt(0));
};
