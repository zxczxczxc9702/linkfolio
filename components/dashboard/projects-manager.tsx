"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/shared/button";
import { createClient } from "@/lib/supabase/client";
import type { PortfolioBundle } from "@/lib/types";
import { moveListItem } from "@/lib/utils";

type ProjectsManagerProps = {
  bundle: PortfolioBundle;
};

type EditableProject = {
  id?: string;
  title: string;
  description: string;
  image: string;
  link: string;
};

type ManagedProject = EditableProject & {
  id: string;
};

const emptyProject: EditableProject = {
  title: "",
  description: "",
  image: "",
  link: ""
};

export function ProjectsManager({ bundle }: ProjectsManagerProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [projects, setProjects] = useState<ManagedProject[]>(
    bundle.projects.map((project) => ({
      id: project.id,
      title: project.title,
      description: project.description ?? "",
      image: project.image ?? "",
      link: project.link ?? ""
    }))
  );
  const [draft, setDraft] = useState<EditableProject>(emptyProject);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyKey, setBusyKey] = useState("");

  const canAddMore = bundle.user.plan === "pro" || projects.length < 3;

  async function uploadImage(file: File) {
    const extension = file.name.split(".").pop() || "png";
    const path = `${bundle.user.id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from("projects").upload(path, file, {
      upsert: true
    });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data } = supabase.storage.from("projects").getPublicUrl(path);
    return data.publicUrl;
  }

  async function createProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusyKey("create");
    setError("");
    setMessage("");

    const response = await fetch("/api/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(draft)
    });

    const result = await response.json();
    setBusyKey("");

    if (!response.ok) {
      setError(result.error || "Unable to create project.");
      return;
    }

    setDraft(emptyProject);
    setMessage("Project added.");
    router.refresh();
  }

  async function saveProject(project: ManagedProject) {
    setBusyKey(project.id);
    setError("");
    setMessage("");

    const response = await fetch("/api/projects", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(project)
    });

    const result = await response.json();
    setBusyKey("");

    if (!response.ok) {
      setError(result.error || "Unable to update project.");
      return;
    }

    setMessage("Project updated.");
    router.refresh();
  }

  async function deleteProject(projectId: string) {
    setBusyKey(`delete-${projectId}`);
    setError("");
    setMessage("");

    const response = await fetch(`/api/projects?id=${projectId}`, {
      method: "DELETE"
    });

    const result = await response.json();
    setBusyKey("");

    if (!response.ok) {
      setError(result.error || "Unable to delete project.");
      return;
    }

    setProjects((current) => current.filter((project) => project.id !== projectId));
    setMessage("Project deleted.");
    router.refresh();
  }

  async function persistProjectOrder(nextProjects: ManagedProject[], previousProjects: ManagedProject[]) {
    setBusyKey("reorder");
    setError("");
    setMessage("");

    const response = await fetch("/api/projects/order", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        projectIds: nextProjects.map((project) => project.id ?? "")
      })
    });

    const result = await response.json();
    setBusyKey("");

    if (!response.ok) {
      setProjects(previousProjects);
      setError(result.error || "Unable to reorder projects.");
      return;
    }

    setMessage("Project order updated.");
    router.refresh();
  }

  function moveProject(projectId: string, direction: "up" | "down") {
    const currentIndex = projects.findIndex((project) => project.id === projectId);

    if (currentIndex === -1) {
      return;
    }

    const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= projects.length) {
      return;
    }

    const nextProjects = moveListItem(projects, currentIndex, targetIndex);
    const previousProjects = [...projects];
    setProjects(nextProjects);
    void persistProjectOrder(nextProjects, previousProjects);
  }

  async function handleDraftUpload(file: File) {
    setBusyKey("upload-draft");
    setError("");

    const publicUrl = await uploadImage(file).catch((uploadError: Error) => {
      setError(uploadError.message);
      return "";
    });

    setBusyKey("");

    if (publicUrl) {
      setDraft((current) => ({
        ...current,
        image: publicUrl
      }));
      setMessage("Project image uploaded. Save the project to publish it.");
    }
  }

  async function handleProjectUpload(projectId: string, file: File) {
    setBusyKey(`upload-${projectId}`);
    setError("");

    const publicUrl = await uploadImage(file).catch((uploadError: Error) => {
      setError(uploadError.message);
      return "";
    });

    setBusyKey("");

    if (publicUrl) {
      setProjects((current) =>
        current.map((project) =>
          project.id === projectId
            ? {
                ...project,
                image: publicUrl
              }
            : project
        )
      );
      setMessage("Project image uploaded. Save changes to publish it.");
    }
  }

  function updateProjectField(projectId: string, key: keyof EditableProject, value: string) {
    setProjects((current) =>
      current.map((project) =>
        project.id === projectId
          ? {
              ...project,
              [key]: value
            }
          : project
      )
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-white/60 bg-white/90 p-8 shadow-soft backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <span className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-orange-700">
              Project portfolio
            </span>
            <h1 className="font-display text-4xl font-semibold text-slate-900">Show what you ship</h1>
            <p className="max-w-2xl text-sm text-slate-600">
              Add launch snapshots, case studies, client work, or side projects that make the public page credible.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-700">
            Current plan: <span className="font-semibold uppercase">{bundle.user.plan}</span>
            <br />
            {bundle.user.plan === "free"
              ? "Free accounts can publish up to 3 projects."
              : "Pro accounts have unlimited projects and public resume downloads."}
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/60 bg-white/90 p-8 shadow-soft backdrop-blur">
        <div className="space-y-3">
          <h2 className="font-display text-2xl text-slate-900">Add a project</h2>
          <p className="text-sm text-slate-600">Keep entries concise. Public pages work best when every project is skimmable.</p>
        </div>

        <form className="mt-6 grid gap-5" onSubmit={createProject}>
          <div className="grid gap-5 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Title</span>
              <input
                required
                value={draft.title}
                onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500"
                placeholder="ShipBoard analytics"
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Link</span>
              <input
                value={draft.link}
                onChange={(event) => setDraft((current) => ({ ...current, link: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500"
                placeholder="https://..."
              />
            </label>
          </div>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Description</span>
            <textarea
              rows={4}
              value={draft.description}
              onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
              className="w-full rounded-3xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500"
              placeholder="What it is, why it matters, and what you contributed."
            />
          </label>

          <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-end">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Image URL</span>
              <input
                value={draft.image}
                onChange={(event) => setDraft((current) => ({ ...current, image: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500"
                placeholder="https://..."
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Upload image
              <input
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    void handleDraftUpload(file);
                  }
                }}
                className="mt-2 block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-800"
              />
            </label>
          </div>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          {message ? <p className="text-sm text-teal-700">{message}</p> : null}

          <Button type="submit" disabled={!canAddMore || busyKey !== ""}>
            {busyKey === "create" ? "Adding project..." : canAddMore ? "Add project" : "Free limit reached"}
          </Button>
        </form>
      </section>

      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-slate-900">Published projects</h2>
          <p className="text-sm text-slate-500">{projects.length} total · order controls the public page sequence</p>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/70 p-10 text-center text-sm text-slate-600">
            No projects yet. Add one above to populate your public portfolio page.
          </div>
        ) : null}

        <div className="space-y-5">
          {projects.map((project) => (
            <article
              key={project.id}
              className="rounded-[2rem] border border-white/60 bg-white/90 p-8 shadow-soft backdrop-blur"
            >
              <div className="grid gap-5 md:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Title</span>
                  <input
                    value={project.title}
                    onChange={(event) => updateProjectField(project.id, "title", event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Link</span>
                  <input
                    value={project.link}
                    onChange={(event) => updateProjectField(project.id, "link", event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500"
                  />
                </label>

                <label className="space-y-2 md:col-span-2">
                  <span className="text-sm font-medium text-slate-700">Description</span>
                  <textarea
                    rows={4}
                    value={project.description}
                    onChange={(event) => updateProjectField(project.id, "description", event.target.value)}
                    className="w-full rounded-3xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Image URL</span>
                  <input
                    value={project.image}
                    onChange={(event) => updateProjectField(project.id, "image", event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500"
                  />
                </label>

                <label className="block text-sm font-medium text-slate-700">
                  Upload image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) {
                        void handleProjectUpload(project.id, file);
                      }
                    }}
                    className="mt-2 block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-800"
                  />
                </label>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  onClick={() => void saveProject(project)}
                  disabled={busyKey !== ""}
                >
                  {busyKey === project.id ? "Saving..." : "Save changes"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => moveProject(project.id, "up")}
                  disabled={busyKey !== "" || projects[0]?.id === project.id}
                >
                  Move up
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => moveProject(project.id, "down")}
                  disabled={busyKey !== "" || projects[projects.length - 1]?.id === project.id}
                >
                  Move down
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => void deleteProject(project.id)}
                  disabled={busyKey !== ""}
                >
                  {busyKey === `delete-${project.id}` ? "Deleting..." : "Delete"}
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
