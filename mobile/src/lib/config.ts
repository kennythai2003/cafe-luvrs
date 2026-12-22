// Where the API is. In development it runs on the same computer that serves this app.
import Constants from "expo-constants";

const devHost = Constants.expoConfig?.hostUri?.split(":")[0].replace("127.0.0.1", "localhost") ?? "localhost";
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${devHost}:3001`;

// google refuses to send people back to a private network address, so a real phone talking to a
// computer over wi-fi can only use email. the simulator (localhost) and a deployed api are fine
export const CAN_USE_GOOGLE = API_URL.startsWith("https://") || API_URL.startsWith("http://localhost");
