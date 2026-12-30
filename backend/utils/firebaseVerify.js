import axios from "axios";
import jwt from "jsonwebtoken";
import { AppError } from "./appError.js";

const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "interviewiq-2fdca";
const CERTS_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

let cachedCerts = null;
let certsExpiresAt = 0;

const getPublicCerts = async () => {
  if (cachedCerts && Date.now() < certsExpiresAt) {
    return cachedCerts;
  }

  const response = await axios.get(CERTS_URL, { timeout: 5000 });
  const cacheControl = response.headers["cache-control"] || "";
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeSeconds = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;

  cachedCerts = response.data;
  certsExpiresAt = Date.now() + maxAgeSeconds * 1000;
  return cachedCerts;
};

/**
 * Verifies a Firebase ID token against Google's X.509 public certificates.
 */
export const verifyFirebaseIdToken = async (idToken) => {
  if (!idToken || typeof idToken !== "string") {
    throw new AppError("Firebase ID token is required", 401, "MISSING_FIREBASE_TOKEN");
  }

  const decodedHeader = jwt.decode(idToken, { complete: true });
  const kid = decodedHeader?.header?.kid;
  if (!kid || decodedHeader?.header?.alg !== "RS256") {
    throw new AppError("Invalid Firebase token header", 401, "INVALID_FIREBASE_TOKEN");
  }

  const certs = await getPublicCerts();
  const cert = certs[kid];
  if (!cert) {
    throw new AppError("Unable to verify Firebase token signature", 401, "INVALID_FIREBASE_CERT");
  }

  try {
    const payload = jwt.verify(idToken, cert, {
      algorithms: ["RS256"],
      audience: FIREBASE_PROJECT_ID,
      issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
    });

    if (!payload.sub || !payload.email) {
      throw new AppError("Firebase token missing required user claims", 401, "INVALID_FIREBASE_CLAIMS");
    }

    return {
      uid: payload.sub,
      email: payload.email.toLowerCase(),
      name: payload.name || payload.email.split("@")[0],
      picture: payload.picture || "",
      emailVerified: Boolean(payload.email_verified),
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("Invalid or expired Google sign-in token", 401, "FIREBASE_TOKEN_EXPIRED");
  }
};
