import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { getProfileDbClient, isMissingTable } from "@/lib/profile/load-profile";

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_BYTES = 2 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ data: null, error: "Invalid multipart form upload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ data: null, error: "Please select an image file." }, { status: 400 });
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { data: null, error: "Only PNG, JPG, and WebP images are supported." },
      { status: 400 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { data: null, error: "Profile image must be 2 MB or smaller." },
      { status: 400 }
    );
  }

  const client = getProfileDbClient();
  if (!client) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  const ext = file.type.split("/")[1] === "jpeg" ? "jpg" : file.type.split("/")[1];
  const filePath = `${user.id}/avatar-${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await client.storage
    .from("profile-avatars")
    .upload(filePath, buffer, { contentType: file.type, upsert: true });

  if (uploadError) {
    return NextResponse.json(
      {
        data: null,
        error:
          "Unable to upload avatar to Supabase Storage bucket `profile-avatars`. Run `0004_profile_and_hackathons.sql` first.",
      },
      { status: 503 }
    );
  }

  const { data: urlData } = client.storage.from("profile-avatars").getPublicUrl(filePath);
  const avatarUrl = urlData.publicUrl;

  const { error: saveError } = await client.from("user_profiles").upsert(
    {
      user_id: user.id,
      email: user.email,
      full_name: user.fullName || user.email.split("@")[0],
      avatar_url: avatarUrl,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (saveError) {
    return NextResponse.json(
      {
        data: null,
        error: isMissingTable(saveError.code, saveError.message)
          ? "Image uploaded, but `user_profiles` table is missing. Run `0004_profile_and_hackathons.sql`."
          : "Image uploaded, but failed to save avatar URL on profile.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({ data: { avatarUrl }, error: null }, { status: 200 });
}
