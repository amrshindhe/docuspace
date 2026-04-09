import { google } from "googleapis";

function getAuthClient(accessToken: string) {
  const auth = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );
  auth.setCredentials({ access_token: accessToken });
  return auth;
}

export async function createGoogleDoc(
  accessToken: string,
  title: string
): Promise<{ id: string; url: string }> {
  const auth = getAuthClient(accessToken);
  const drive = google.drive({ version: "v3", auth });

  const response = await drive.files.create({
    requestBody: {
      name: title,
      mimeType: "application/vnd.google-apps.document",
    },
    fields: "id,webViewLink",
  });

  return {
    id: response.data.id!,
    url: response.data.webViewLink!,
  };
}

export async function createGoogleSheet(
  accessToken: string,
  title: string
): Promise<{ id: string; url: string }> {
  const auth = getAuthClient(accessToken);
  const drive = google.drive({ version: "v3", auth });

  const response = await drive.files.create({
    requestBody: {
      name: title,
      mimeType: "application/vnd.google-apps.spreadsheet",
    },
    fields: "id,webViewLink",
  });

  return {
    id: response.data.id!,
    url: response.data.webViewLink!,
  };
}

export async function createGoogleSlides(
  accessToken: string,
  title: string
): Promise<{ id: string; url: string }> {
  const auth = getAuthClient(accessToken);
  const drive = google.drive({ version: "v3", auth });

  const response = await drive.files.create({
    requestBody: {
      name: title,
      mimeType: "application/vnd.google-apps.presentation",
    },
    fields: "id,webViewLink",
  });

  return {
    id: response.data.id!,
    url: response.data.webViewLink!,
  };
}
