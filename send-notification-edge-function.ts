// supabase/functions/send-notification/index.ts
// Deploy: Supabase Dashboard → Edge Functions → New Function → paste this

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const SUPABASE_URL = "https://nkdowbciphpvuuhxxbve.supabase.co";
const SUPABASE_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5rZG93YmNpcGhwdnV1aHh4YnZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc1MzA1NDYsImV4cCI6MjA5MzEwNjU0Nn0.Me6F5W2FXR35sRk0i_4qeSK_MeTbANhW4c4845RoGbc";

// ✅ Service account from your downloaded JSON file
const SERVICE_ACCOUNT = {
  project_id: "notification-489f5",
  private_key_id: "f28c93228eab262ef1eb88a5fa54cd309cf9e297",
  private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDk5J6nKkVInc3u\nv8dBedz+t6UHArq4II7GPCsUDTYfgtnglSjzm21eAB9mf5tKNxKiXEujICd72WlV\npGCesUk5rIldx4adRHWZG5LjxPVFF+s7oWUXDXOKGcdP3Ho4+g38Z6UtpYfyKgmX\n+dg8yeJ5Sn0Om2obpvdOdyeKZBHYsJQTXhN5Pm7N9WL8y1hTajyW40giD8/W2oDs\nbPX/RpUKpjTz9qPrmq2iEcAyanpjWy7cLG9KqpniaoGI0u72UePJFyvId+7HyDJY\nVdgIDtLz3XYR/sd2True1tDHLAvjFJKDuYeloyrNL7emlDYfuAyCikGD8VEg8Lkc\noDWjm8o5AgMBAAECggEANOjxEKC5j8HkmMgNigHetyWh2OdFXKsv/bxqU9IC/RE9\nBohMRVWcGCLMn1+neKYW4V+W32AfKGaXDgQ3jm9aRyHuRfaJlEB/M5N3Zr3AWYag\nKnJSIRxLpTR0yW3kdde9lGcr/Et7i5uyiIYpOVIMjy+MDWyZAEfd+m4aPogHxRAK\nXPpw0yqqiAGSv+JUze6cNgEu0XRJuCcVOtm7nBRK7Dp6EUq7e3IuRuq24FP6qbFw\n8HeeiaIh5JchENiWdogh/4gJrTc3UCcXnadN5o/eyoMpWXO5LemCvyhxmSIjQ4Zo\nrSKKr+liEpa/h073EcKRwCWRbSAuWoC4u7C08cjhJQKBgQDyrplwHhjeWt9BEFLF\nJISS7uUyfCB96Gk9D7iLxomA6DpUuT8oQVChfT4T4IMxyVrLk6p02ImEijkjLZt5\nwlFFKKMi9ATOk99gVG8MIFOr3mFDKyfC7aKuZHhiLbqqfoSZ1QN7UnxYppiBUjxe\nv+s5RARNLgr97Sv1uGmUGT4gLQKBgQDxdE0Z7DiCJXHE1sJeG+Isy5hkaO8AEUg3\nYSSypuKEbdUvzeBvrUk2H1OXC0HjsX4w3jcKrUNDsYJ3WG4U0O7llLZf5S9vHNcg\nltgSn6IWEJtDz52qhpt0Yu0k6pGYUZhYb+3uK5DPCI+QS9fhGHPB0GCkKVP5xakn\nz/wZxyLNvQKBgHOHeRYtzcr02blgqvadBtvoDIZ3HwSxgoAGHuWzszwB0dsJgS6J\nwXfPZqERzYMDB01I0+niN704DDFaAdz6C7RvvxHhtvQc40c5is/sB8kXCZhvT/N1\nK2/39nNOr8GAj2GoTYsE3ptZW9qcqo60sKdHYQDY/XSa1sWYb/KH/dJVAoGAQ8Op\nM+JJBbWulVjUmgbnVj0ZmuycTv+Krgg0fXM61YHhuBXmrFEM4ASwuA5vwpB44wwq\nlHOGEkSKYiZOVsdAlOxEtusigeOtOLc9ExT8L4cfnEtza311uZdeCONQU1hrEj7v\nns1ZSdGUQSIYB1OOgVGTHd9/cvUXgVXs4esyiF0CgYEAkbLwOWLtMOfG988S6D3Y\nq7RDSx6KkzgmneVCDhdnCneji1CyYd2VNi62bz2FTLkdroceXTU7fSI9xJqLmPa4\navm65c22lRULA+zueBZHFJ6SYu0QanROCoq5eT9TGncNTX47MUxYbJf8UfB+rOrd\nk/Kj0hFGjd23/3Ph0fr5PcY=\n-----END PRIVATE KEY-----\n",
  client_email: "firebase-adminsdk-fbsvc@notification-489f5.iam.gserviceaccount.com",
  client_id: "109530185583563530413",
  token_uri: "https://oauth2.googleapis.com/token",
};

const FCM_ENDPOINT = `https://fcm.googleapis.com/v1/projects/${SERVICE_ACCOUNT.project_id}/messages:send`;

// Generate OAuth2 access token from service account JWT
async function getAccessToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT" };
  const payload = {
    iss: SERVICE_ACCOUNT.client_email,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: SERVICE_ACCOUNT.token_uri,
    iat: now,
    exp: now + 3600,
  };

  const encode = (obj: object) =>
    btoa(JSON.stringify(obj)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");

  const headerB64 = encode(header);
  const payloadB64 = encode(payload);
  const signingInput = `${headerB64}.${payloadB64}`;

  const keyData = SERVICE_ACCOUNT.private_key
    .replace("-----BEGIN PRIVATE KEY-----", "")
    .replace("-----END PRIVATE KEY-----", "")
    .replace(/\s/g, "");

  const binaryKey = Uint8Array.from(atob(keyData), (c) => c.charCodeAt(0));

  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    binaryKey,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    new TextEncoder().encode(signingInput)
  );

  const sigB64 = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");

  const jwt = `${signingInput}.${sigB64}`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });

  const tokenData = await tokenRes.json();
  if (!tokenData.access_token) {
    throw new Error("Failed to get access token: " + JSON.stringify(tokenData));
  }
  return tokenData.access_token;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, content-type",
      },
    });
  }

  try {
    const { location, title, body } = await req.json();
    if (!location || !title) {
      return new Response(JSON.stringify({ error: "location and title required" }), { status: 400 });
    }

    // Fetch all users in this location who have an FCM token
    const usersRes = await fetch(
      `${SUPABASE_URL}/rest/v1/users?location=eq.${location}&fcm_token=not.is.null&select=fcm_token`,
      {
        headers: {
          apikey: SUPABASE_ANON,
          Authorization: `Bearer ${SUPABASE_ANON}`,
        },
      }
    );
    const users = await usersRes.json();

    if (!users.length) {
      return new Response(
        JSON.stringify({ message: "No users with tokens in this location", sent: 0 }),
        { status: 200, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
      );
    }

    const accessToken = await getAccessToken();
    let sent = 0;
    const errors = [];

    for (const user of users) {
      const msg = {
        message: {
          token: user.fcm_token,
          notification: { title, body: body || "" },
          webpush: {
            notification: {
              title,
              body: body || "",
              icon: "/icon-192.png",
              badge: "/icon-192.png",
              tag: "collection-notif",
              renotify: true,
            },
          },
        },
      };

      const fcmRes = await fetch(FCM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(msg),
      });

      if (fcmRes.ok) {
        sent++;
      } else {
        const errText = await fcmRes.text();
        errors.push({ token: user.fcm_token.slice(0, 20) + "...", error: errText });
        // Clean up invalid tokens
        if (errText.includes("UNREGISTERED") || errText.includes("NOT_FOUND")) {
          await fetch(`${SUPABASE_URL}/rest/v1/users?fcm_token=eq.${encodeURIComponent(user.fcm_token)}`, {
            method: "PATCH",
            headers: {
              apikey: SUPABASE_ANON,
              Authorization: `Bearer ${SUPABASE_ANON}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ fcm_token: null }),
          });
        }
      }
    }

    return new Response(
      JSON.stringify({ sent, total: users.length, errors }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  }
});
