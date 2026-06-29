import type { ProjectResponse, SettingsResponse } from "../types/brand";

export async function loadSettings(): Promise<SettingsResponse> {
  const response = await fetch("/api/settings");
  if (!response.ok) {
    throw new Error(await readError(response));
  }

  return response.json() as Promise<SettingsResponse>;
}

export async function saveSettings(yaml: string): Promise<SettingsResponse> {
  const response = await fetch("/api/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ yaml })
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  return response.json() as Promise<SettingsResponse>;
}

export async function uploadImage(file: File): Promise<{ path: string; filename: string; originalName: string }> {
  const form = new FormData();
  form.append("image", file);

  const response = await fetch("/api/uploads", {
    method: "POST",
    body: form
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  return response.json() as Promise<{ path: string; filename: string; originalName: string }>;
}

export async function loadProjectConfig(): Promise<ProjectResponse> {
  const response = await fetch("/api/project");
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  return response.json() as Promise<ProjectResponse>;
}

export async function saveProjectConfig(yaml: string): Promise<ProjectResponse> {
  const response = await fetch("/api/project", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ yaml })
  });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  return response.json() as Promise<ProjectResponse>;
}

async function readError(response: Response) {
  try {
    const body = (await response.json()) as { error?: string };
    return body.error ?? response.statusText;
  } catch {
    return response.statusText;
  }
}
