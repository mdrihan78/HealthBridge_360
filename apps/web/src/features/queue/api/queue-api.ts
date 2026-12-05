import type { QueueToken, DoctorQueueSummary } from "../types";

// In-memory mock queue state so interactions update immediately during session
let inMemoryQueue: QueueToken[] = [
  {
    id: "token-001",
    token_number: "A-01",
    case_id: "case-prev-001",
    patient_id: "pat-999",
    patient_name: "Tania Akter",
    doctor_id: "mock-user-001",
    doctor_name: "Dr. Rafiqul Islam",
    doctor_hospital: "Dhaka Medical College Hospital",
    chamber_address: "Green Road, Dhanmondi, Dhaka",
    urgency: "yellow",
    status: "in_consultation",
    position_in_queue: 0,
    patients_ahead: 0,
    estimated_wait_minutes: 0,
    current_serving_token: "A-01",
    doctor_session_start: "10:00 AM",
    doctor_session_end: "02:00 PM",
    average_consultation_minutes: 10,
    created_at: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
  },
  {
    id: "token-002",
    token_number: "A-02",
    case_id: "case-amber-002",
    patient_id: "pat-002",
    patient_name: "Abdul Karim",
    doctor_id: "mock-user-001",
    doctor_name: "Dr. Rafiqul Islam",
    doctor_hospital: "Dhaka Medical College Hospital",
    chamber_address: "Green Road, Dhanmondi, Dhaka",
    urgency: "red",
    status: "waiting",
    position_in_queue: 1,
    patients_ahead: 0,
    estimated_wait_minutes: 10,
    current_serving_token: "A-01",
    doctor_session_start: "10:00 AM",
    doctor_session_end: "02:00 PM",
    average_consultation_minutes: 10,
    created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: "token-003",
    token_number: "A-03",
    case_id: "case-yellow-003",
    patient_id: "pat-003",
    patient_name: "Nasima Begum",
    doctor_id: "mock-user-001",
    doctor_name: "Dr. Rafiqul Islam",
    doctor_hospital: "Dhaka Medical College Hospital",
    chamber_address: "Green Road, Dhanmondi, Dhaka",
    urgency: "yellow",
    status: "waiting",
    position_in_queue: 2,
    patients_ahead: 1,
    estimated_wait_minutes: 20,
    current_serving_token: "A-01",
    doctor_session_start: "10:00 AM",
    doctor_session_end: "02:00 PM",
    average_consultation_minutes: 10,
    created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
  },
  {
    id: "token-004",
    token_number: "A-04",
    case_id: "case-green-004",
    patient_id: "mock-user-001", // Default current patient
    patient_name: "Mohammad Ali (You)",
    doctor_id: "mock-user-001",
    doctor_name: "Dr. Rafiqul Islam",
    doctor_hospital: "Dhaka Medical College Hospital",
    chamber_address: "Green Road, Dhanmondi, Dhaka",
    urgency: "green",
    status: "waiting",
    position_in_queue: 4,
    patients_ahead: 3,
    estimated_wait_minutes: 30,
    current_serving_token: "A-01",
    doctor_session_start: "10:00 AM",
    doctor_session_end: "02:00 PM",
    average_consultation_minutes: 10,
    created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  },
  {
    id: "token-005",
    token_number: "A-05",
    case_id: "case-green-005",
    patient_id: "pat-005",
    patient_name: "Farhana Yasmin",
    doctor_id: "mock-user-001",
    doctor_name: "Dr. Rafiqul Islam",
    doctor_hospital: "Dhaka Medical College Hospital",
    chamber_address: "Green Road, Dhanmondi, Dhaka",
    urgency: "green",
    status: "waiting",
    position_in_queue: 5,
    patients_ahead: 4,
    estimated_wait_minutes: 40,
    current_serving_token: "A-01",
    doctor_session_start: "10:00 AM",
    doctor_session_end: "02:00 PM",
    average_consultation_minutes: 10,
    created_at: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
];

/**
 * Recalculate queue positions and estimated wait times
 * Higher urgency (red > yellow > green) is ordered first!
 */
export function recalculateQueue(tokens: QueueToken[]): QueueToken[] {
  const currentConsulting = tokens.find((t) => t.status === "in_consultation");
  const servingTokenNumber = currentConsulting ? currentConsulting.token_number : (tokens[0]?.token_number || "A-01");

  const waitingTokens = tokens.filter((t) => t.status === "waiting");

  // Sort by urgency priority (red = 1, yellow = 2, green = 3), then by creation time
  const urgencyRank: Record<string, number> = { red: 1, yellow: 2, green: 3 };
  waitingTokens.sort((a, b) => {
    const rA = urgencyRank[a.urgency] ?? 3;
    const rB = urgencyRank[b.urgency] ?? 3;
    if (rA !== rB) return rA - rB;
    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  });

  return tokens.map((token) => {
    if (token.status === "completed") {
      return {
        ...token,
        position_in_queue: 0,
        patients_ahead: 0,
        estimated_wait_minutes: 0,
        current_serving_token: servingTokenNumber,
      };
    }
    if (token.status === "in_consultation") {
      return {
        ...token,
        position_in_queue: 0,
        patients_ahead: 0,
        estimated_wait_minutes: 0,
        current_serving_token: token.token_number,
      };
    }

    const indexInWaiting = waitingTokens.findIndex((wt) => wt.id === token.id);
    const patientsAhead = indexInWaiting >= 0 ? indexInWaiting : 0;
    const positionInQueue = patientsAhead + 1;
    const estimatedWait = positionInQueue * token.average_consultation_minutes;

    return {
      ...token,
      position_in_queue: positionInQueue,
      patients_ahead: patientsAhead,
      estimated_wait_minutes: estimatedWait,
      current_serving_token: servingTokenNumber,
    };
  });
}

/**
 * Fetch patient's active queue token
 */
export async function getPatientActiveQueueToken(patientId?: string): Promise<QueueToken | null> {
  // Always update positions
  inMemoryQueue = recalculateQueue(inMemoryQueue);

  // If mock mode or fallback
  const targetPatientId = patientId || "mock-user-001";
  const userToken = inMemoryQueue.find(
    (t) => (t.patient_id === targetPatientId || t.patient_id === "mock-user-001") && t.status !== "completed"
  );

  return userToken || inMemoryQueue[3] || null;
}

/**
 * Fetch doctor's live queue summary
 */
export async function getDoctorQueueSummary(doctorId: string): Promise<DoctorQueueSummary> {
  inMemoryQueue = recalculateQueue(inMemoryQueue);

  const doctorTokens = inMemoryQueue.filter((t) => t.doctor_id === doctorId || t.doctor_id === "mock-user-001");
  const currentlyServing = doctorTokens.find((t) => t.status === "in_consultation");
  const waitingTokens = doctorTokens.filter((t) => t.status === "waiting");
  const completedTokens = doctorTokens.filter((t) => t.status === "completed");

  return {
    doctor_id: doctorId,
    doctor_name: "Dr. Rafiqul Islam",
    is_chamber_active: true,
    session_started_at: "10:00 AM",
    session_ends_at: "02:00 PM",
    current_serving_token: currentlyServing ? currentlyServing.token_number : (waitingTokens[0]?.token_number || null),
    total_waiting: waitingTokens.length,
    total_completed: completedTokens.length,
    avg_duration_minutes: 10,
    tokens: doctorTokens,
  };
}

/**
 * Advance doctor queue: call next patient
 */
export async function advanceDoctorQueue(doctorId: string, nextTokenId?: string): Promise<DoctorQueueSummary> {
  // Mark current consulting token as completed
  inMemoryQueue = inMemoryQueue.map((t) => {
    if ((t.doctor_id === doctorId || t.doctor_id === "mock-user-001") && t.status === "in_consultation") {
      return { ...t, status: "completed" };
    }
    return t;
  });

  // Pick target or next waiting token
  const waitingTokens = inMemoryQueue.filter(
    (t) => (t.doctor_id === doctorId || t.doctor_id === "mock-user-001") && t.status === "waiting"
  );

  if (nextTokenId) {
    inMemoryQueue = inMemoryQueue.map((t) => (t.id === nextTokenId ? { ...t, status: "in_consultation" } : t));
  } else if (waitingTokens.length > 0 && waitingTokens[0]) {
    const nextToken = waitingTokens[0];
    inMemoryQueue = inMemoryQueue.map((t) => (t.id === nextToken.id ? { ...t, status: "in_consultation" } : t));
  }

  inMemoryQueue = recalculateQueue(inMemoryQueue);
  return getDoctorQueueSummary(doctorId);
}

/**
 * Create or assign a new queue token for a patient case
 */
export async function createQueueTokenForCase(
  caseId: string,
  patientId: string,
  doctorId: string,
  urgency: "red" | "yellow" | "green",
  patientName: string = "Patient"
): Promise<QueueToken> {
  const nextTokenNum = `A-0${inMemoryQueue.length + 1}`;
  const newToken: QueueToken = {
    id: `token-${Date.now()}`,
    token_number: nextTokenNum,
    case_id: caseId,
    patient_id: patientId,
    patient_name: patientName,
    doctor_id: doctorId,
    doctor_name: "Dr. Rafiqul Islam",
    doctor_hospital: "Dhaka Medical College Hospital",
    chamber_address: "Green Road, Dhanmondi, Dhaka",
    urgency,
    status: "waiting",
    position_in_queue: inMemoryQueue.length + 1,
    patients_ahead: inMemoryQueue.filter((t) => t.status === "waiting").length,
    estimated_wait_minutes: 10 * (inMemoryQueue.filter((t) => t.status === "waiting").length + 1),
    current_serving_token: inMemoryQueue.find((t) => t.status === "in_consultation")?.token_number || "A-01",
    doctor_session_start: "10:00 AM",
    doctor_session_end: "02:00 PM",
    average_consultation_minutes: 10,
    created_at: new Date().toISOString(),
  };

  inMemoryQueue.push(newToken);
  inMemoryQueue = recalculateQueue(inMemoryQueue);
  const found = inMemoryQueue.find((t) => t.id === newToken.id);
  return found || newToken;
}
