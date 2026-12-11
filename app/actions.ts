"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { humanizeDbError } from "@/lib/error-messages";

export async function signInAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !email.includes("@")) {
    redirect("/login?error=" + encodeURIComponent("Введите корректный адрес электронной почты."));
  }
  if (password.length < 6) {
    redirect("/login?error=" + encodeURIComponent("Пароль должен содержать не менее 6 символов."));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect("/login?error=" + encodeURIComponent(humanizeDbError(error.message)));
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signUpAction(formData: FormData) {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (fullName.length < 2) {
    redirect("/login?mode=signup&error=" + encodeURIComponent("Укажите ваше имя (минимум 2 символа)."));
  }
  if (!email || !email.includes("@")) {
    redirect("/login?mode=signup&error=" + encodeURIComponent("Введите корректный email."));
  }
  if (password.length < 6) {
    redirect("/login?mode=signup&error=" + encodeURIComponent("Придумайте пароль длиной от 6 символов."));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });

  if (error) {
    redirect("/login?mode=signup&error=" + encodeURIComponent(humanizeDbError(error.message)));
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

// --- CRUD для ученика (bookings) ---

export async function createBookingAction(formData: FormData) {
  const classId = String(formData.get("classId") ?? "").trim();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }
  if (!classId) {
    redirect("/?error=" + encodeURIComponent("Не выбрано занятие для записи."));
  }

  const { error } = await supabase.from("bookings").insert({
    user_id: user.id,
    class_id: classId,
    status: "Подтверждена",
  });

  if (error) {
    redirect(`/lessons/${classId}?formError=` + encodeURIComponent(humanizeDbError(error.message)));
  }

  revalidatePath("/", "layout");
  redirect(`/lessons/${classId}?formSuccess=1`);
}

export async function rescheduleBookingAction(formData: FormData) {
  const bookingId = String(formData.get("bookingId") ?? "").trim();
  const newClassId = String(formData.get("newClassId") ?? "").trim();

  if (!bookingId || !newClassId) {
    redirect("/bookings?error=" + encodeURIComponent("Выберите новое занятие из списка для переноса."));
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("bookings")
    .update({ class_id: newClassId })
    .eq("id", bookingId);

  if (error) {
    redirect("/bookings?error=" + encodeURIComponent(humanizeDbError(error.message)));
  }

  revalidatePath("/", "layout");
  redirect("/bookings?notice=" + encodeURIComponent("Запись успешно перенесена на другое время."));
}

export async function cancelBookingAction(formData: FormData) {
  const bookingId = String(formData.get("bookingId") ?? "").trim();
  const supabase = await createClient();

  const { error } = await supabase.from("bookings").delete().eq("id", bookingId);

  if (error) {
    redirect("/bookings?error=" + encodeURIComponent(humanizeDbError(error.message)));
  }

  revalidatePath("/", "layout");
  redirect("/bookings?notice=" + encodeURIComponent("Запись отменена, место снова свободно."));
}

// --- CRUD для администратора (classes) ---

export async function createClassAction(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const teacher = String(formData.get("teacher") ?? "").trim();
  const startsAtRaw = String(formData.get("startsAt") ?? "").trim();
  const durationMinutes = Number(formData.get("durationMinutes") ?? 90);
  const capacity = Number(formData.get("capacity") ?? 6);
  const price = Number(formData.get("price") ?? 2500);
  const description = String(formData.get("description") ?? "").trim();

  if (title.length < 3) {
    redirect("/?formError=" + encodeURIComponent("Название занятия должно быть не короче 3 символов."));
  }
  if (teacher.length < 2) {
    redirect("/?formError=" + encodeURIComponent("Укажите имя мастера."));
  }
  if (!startsAtRaw || Number.isNaN(Date.parse(startsAtRaw))) {
    redirect("/?formError=" + encodeURIComponent("Укажите корректную дату и время начала занятия."));
  }
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 30) {
    redirect("/?formError=" + encodeURIComponent("Количество мест должно быть целым числом от 1 до 30."));
  }

  const supabase = await createClient();
  const { error } = await supabase.from("classes").insert({
    title,
    teacher,
    starts_at: new Date(startsAtRaw).toISOString(),
    duration_minutes: durationMinutes > 0 ? durationMinutes : 90,
    capacity,
    price: price >= 0 ? price : 0,
    description,
  });

  if (error) {
    redirect("/?formError=" + encodeURIComponent(humanizeDbError(error.message)));
  }

  revalidatePath("/", "layout");
  redirect("/?notice=" + encodeURIComponent("Новое занятие добавлено в расписание."));
}

export async function updateClassAction(formData: FormData) {
  const classId = String(formData.get("classId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const teacher = String(formData.get("teacher") ?? "").trim();
  const capacity = Number(formData.get("capacity") ?? 1);
  const price = Number(formData.get("price") ?? 0);
  const description = String(formData.get("description") ?? "").trim();

  if (title.length < 3 || teacher.length < 2) {
    redirect(`/lessons/${classId}?formError=` + encodeURIComponent("Название и имя мастера не могут быть пустыми."));
  }
  if (!Number.isInteger(capacity) || capacity < 1) {
    redirect(`/lessons/${classId}?formError=` + encodeURIComponent("Количество мест должно быть больше нуля."));
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("classes")
    .update({ title, teacher, capacity, price, description })
    .eq("id", classId);

  if (error) {
    redirect(`/lessons/${classId}?formError=` + encodeURIComponent(humanizeDbError(error.message)));
  }

  revalidatePath("/", "layout");
  redirect(`/lessons/${classId}?formSuccess=1`);
}

export async function deleteClassAction(formData: FormData) {
  const classId = String(formData.get("classId") ?? "").trim();
  const supabase = await createClient();

  const { error } = await supabase.from("classes").delete().eq("id", classId);

  if (error) {
    redirect(`/lessons/${classId}?formError=` + encodeURIComponent(humanizeDbError(error.message)));
  }

  revalidatePath("/", "layout");
  redirect("/?notice=" + encodeURIComponent("Занятие удалено из расписания."));
}
