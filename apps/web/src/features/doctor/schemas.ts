import { z } from "zod";

export const doctorOnboardingSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters").max(100),
  bmdcNumber: z
    .string()
    .min(3, "BMDC registration number is required")
    .max(30)
    .regex(/^[A-Za-z0-9\-/]+$/, "BMDC number must contain only letters, numbers, and dashes (e.g. A-12345)"),
  specialty: z.string().min(2, "Specialty is required"),
  gender: z.enum(["male", "female", "other"]),
  hospital: z.string().min(2, "Hospital or primary institution is required").max(150),
  chamberAddress: z.string().min(2, "Chamber or clinic address is required").max(250),
  areaCode: z.string().min(2, "Please select an upazila or administrative area"),
  bio: z.string().max(500, "Bio should not exceed 500 characters"),
  nidPhotoPath: z.string().min(1, "Please upload your National ID (NID) photo for verification"),
  consentVerification: z.boolean().refine((val) => val === true, {
    message: "You must consent to professional credential verification",
  }),
});

export type DoctorOnboardingFormData = z.infer<typeof doctorOnboardingSchema>;

export const doctorProfileEditSchema = z.object({
  fullName: z.string().min(2, "Name is required").max(100),
  bmdcNumber: z.string().min(3, "BMDC number is required").max(30),
  specialty: z.string().min(2, "Specialty is required"),
  hospital: z.string().min(2, "Hospital name is required").max(150),
  chamberAddress: z.string().min(2, "Chamber address is required").max(250),
  areaCode: z.string().min(2, "Area is required"),
  bio: z.string().max(500),
  availabilityNote: z.string().max(200),
  avatarUrl: z.string(),
});

export type DoctorProfileEditFormData = z.infer<typeof doctorProfileEditSchema>;

export const prescriptionItemSchema = z.object({
  id: z.string().optional(),
  drug: z.string().min(1, "Drug name is required"),
  dose: z.string().min(1, "Dose is required (e.g. 500mg)"),
  frequency: z.string().min(1, "Frequency is required (e.g. 1+0+1)"),
  duration: z.string().min(1, "Duration is required (e.g. 5 days)"),
  instructions: z.string().default("After meals"),
});

export const testOrderItemSchema = z.object({
  id: z.string().optional(),
  test_name: z.string().min(1, "Test name is required"),
  instructions: z.string().default(""),
});

export const decisionFormSchema = z.object({
  decisionKind: z.enum(["confirmed", "edited", "rejected"]),
  selectedDiseaseSlug: z.string().nullable(),
  freeTextDiagnosis: z.string().default(""),
  diagnosisNotes: z.string().default(""),
  prescriptionItems: z.array(prescriptionItemSchema).default([]),
  testOrders: z.array(testOrderItemSchema).default([]),
  clinicalNotes: z.string().default(""),
});

export type DecisionFormData = z.infer<typeof decisionFormSchema>;

export const addRecordEntrySchema = z.object({
  type: z.enum([
    "condition",
    "allergy",
    "surgery",
    "medication",
    "vaccination",
    "family_history",
    "lab_value",
    "note",
  ]),
  title: z.string().min(1, "Title is required").max(120),
  detailsText: z.string().default(""),
  occurredOn: z.string().min(1, "Date is required"),
});

export type AddRecordEntryFormData = z.infer<typeof addRecordEntrySchema>;
