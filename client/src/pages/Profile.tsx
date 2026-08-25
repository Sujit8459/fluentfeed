import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Loader2 } from "lucide-react";
import { Field, Input, Textarea } from "../components/ui/FormControls";
import CustomSelect from "../components/ui/CustomSelect";
import { SegmentedControl, Card } from "../components/ui/primitives";
import { Button } from "../components/ui/Button";
import { LEVELS, GOALS, TIMES, COUNTRIES } from "../utils/constants";
import { api, ApiRequestError } from "../services/api";
import { useCurrentUserId } from "../hooks/useCurrentUserId";
import { useToast } from "../components/Toast";
import type {
  EnglishLevel,
  LearningGoal,
  PracticeTime,
  ProfileInput,
} from "../types";

const EMPTY_FORM: ProfileInput = {
  name: "",
  username: "",
  englishLevel: "Intermediate",
  learningGoal: "IELTS",
  nativeLanguage: "",
  country: "India",
  preferredTime: "Evening",
  bio: "",
};

type FormErrors = Partial<Record<keyof ProfileInput, string>>;

export function Profile() {
  const { userId, setUserId } = useCurrentUserId();
  const navigate = useNavigate();
  const { show } = useToast();

  const [form, setForm] = useState<ProfileInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loadStatus, setLoadStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >(userId ? "loading" : "ready");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    setLoadStatus("loading");

    api
      .getProfile(userId)
      .then((profile) => {
        if (cancelled) return;

        const {
          id: _id,
          createdAt: _createdAt,
          updatedAt: _updatedAt,
          ...rest
        } = profile;

        setForm(rest);
        setLoadStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setLoadStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  function validate(): FormErrors {
    const next: FormErrors = {};

    if (!form.name.trim()) {
      next.name = "Name is required.";
    }

    if (!/^@[a-z0-9_]{3,29}$/.test(form.username.trim().toLowerCase())) {
      next.username = "Use @ followed by 3-29 lowercase letters, numbers, or underscores.";
    }

    if (!form.nativeLanguage.trim()) {
      next.nativeLanguage = "Native language is required.";
    }

    if (form.bio.length > 280) {
      next.bio = "Bio must be 280 characters or fewer.";
    }

    return next;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const validationErrors = validate();

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);
    setSaved(false);

    try {
      if (userId) {
        await api.updateProfile(userId, form);
      } else {
        const created = await api.createProfile(form);
        setUserId(created.id);
      }

      setSaved(true);

      show(
        "success",
        userId ? "Profile updated." : "Profile created."
      );

      setTimeout(() => navigate("/partners"), 700);
    } catch (err) {
      if (err instanceof ApiRequestError && err.body.details) {
        const fieldErrors: FormErrors = {};

        (err.body.details as { path: string; message: string }[]).forEach(
          (d) => {
            fieldErrors[d.path as keyof ProfileInput] = d.message;
          }
        );

        setErrors(fieldErrors);
      }

      show(
        "error",
        err instanceof Error
          ? err.message
          : "Could not save your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loadStatus === "loading") {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16">
        <div className="flex items-center justify-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading your profile...
        </div>
      </div>
    );
  }

  if (loadStatus === "error") {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16 text-center">
        <p className="text-sm text-error">
          We couldn't load your profile.
        </p>

        <Button
          className="mt-4"
          size="sm"
          onClick={() => setLoadStatus("loading")}
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-12">
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">
          {userId ? "Edit your profile" : "Create your profile"}
        </h1>

        <p className="mt-1.5 text-sm text-muted">
          This is what we use to find compatible practice partners for you.
        </p>
      </div>

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name */}
          <Field label="Name" htmlFor="name" error={errors.name}>
            <Input
              id="name"
              value={form.name}
              error={!!errors.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                })
              }
              placeholder="e.g. Sujit Nagawade"
            />
          </Field>

          <Field label="Username" htmlFor="username" hint="Your unique public handle" error={errors.username}>
            <Input
              id="username"
              value={form.username}
              error={!!errors.username}
              onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })}
              placeholder="e.g. @sujit_4821"
              maxLength={30}
              autoCapitalize="none"
            />
          </Field>

          {/* English Level */}
          <Field label="English Level">
            <SegmentedControl
              options={LEVELS}
              value={form.englishLevel}
              onChange={(v: EnglishLevel) =>
                setForm({
                  ...form,
                  englishLevel: v,
                })
              }
            />
          </Field>

          {/* Learning Goal + Preferred Time */}
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Learning Goal" htmlFor="goal">
              <CustomSelect
                value={form.learningGoal}
                onChange={(value) =>
                  setForm({
                    ...form,
                    learningGoal: value as LearningGoal,
                  })
                }
                options={GOALS.map((goal) => ({
                  value: goal,
                  label: goal,
                }))}
                className="w-full"
              />
            </Field>

            <Field
              label="Preferred Practice Time"
              htmlFor="time"
            >
              <CustomSelect
                value={form.preferredTime}
                onChange={(value) =>
                  setForm({
                    ...form,
                    preferredTime: value as PracticeTime,
                  })
                }
                options={TIMES.map((time) => ({
                  value: time,
                  label: time,
                }))}
                className="w-full"
              />
            </Field>
          </div>

          {/* Native Language + Country */}
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Native Language"
              htmlFor="lang"
              error={errors.nativeLanguage}
            >
              <Input
                id="lang"
                value={form.nativeLanguage}
                error={!!errors.nativeLanguage}
                onChange={(e) =>
                  setForm({
                    ...form,
                    nativeLanguage: e.target.value,
                  })
                }
                placeholder="e.g. Marathi"
              />
            </Field>

            <Field label="Country" htmlFor="country">
              <CustomSelect
                value={form.country}
                onChange={(value) =>
                  setForm({
                    ...form,
                    country: value,
                  })
                }
                options={COUNTRIES.map((country) => ({
                  value: country,
                  label: country,
                }))}
                className="w-full"
              />
            </Field>
          </div>

          {/* Bio */}
          <Field
            label="Short Bio"
            htmlFor="bio"
            hint={`${form.bio.length}/280`}
            error={errors.bio}
          >
            <Textarea
              id="bio"
              rows={3}
              value={form.bio}
              error={!!errors.bio}
              onChange={(e) =>
                setForm({
                  ...form,
                  bio: e.target.value,
                })
              }
              placeholder="What do you want to get better at?"
            />
          </Field>

          {/* Submit */}
          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={saving}
            variant="primary"
          >
            {!saving && (saved ? <Check className="h-4 w-4" /> : null)}
            {userId ? "Save changes" : "Create profile"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
