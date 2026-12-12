import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";
import type { Database } from "./types";

type ScholarshipRow = Database["public"]["Tables"]["scholarships"]["Row"];
type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type ApplicationRow = Database["public"]["Tables"]["applications"]["Row"];

type ApplicationWithScholarship = ApplicationRow & {
  scholarships: Pick<
    ScholarshipRow,
    "id" | "title" | "provider" | "deadline" | "amount" | "official_link"
  > | null;
};

type StoredUser = {
  id: string;
  email: string;
  password: string;
  fullName: string;
  createdAt: string;
};

const SEEDED_SCHOLARSHIPS: ScholarshipRow[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    title: "National Merit-cum-Means Scholarship",
    provider: "Ministry of Education, Govt. of India",
    provider_type: "Government",
    description:
      "Supports meritorious students from economically weaker families pursuing full-time higher education across India.",
    benefits: "Annual tuition and maintenance allowance credited directly via DBT.",
    amount: 50000,
    amount_note: "Per academic year, renewable up to course completion",
    education_levels: ["Undergraduate", "Postgraduate"],
    states: [],
    categories: ["General", "OBC", "SC", "ST", "EWS"],
    genders: [],
    income_limit: 450000,
    min_score: 75,
    disability_only: false,
    eligibility_criteria:
      "Indian nationals enrolled in a recognised degree programme with at least 75% marks and annual family income up to ₹4,50,000.",
    required_documents: [
      "Marksheet",
      "Income Certificate",
      "Identity Proof",
      "Admission Proof",
      "Bank Passbook",
    ],
    deadline: "2027-03-31",
    official_link: "https://scholarships.gov.in",
    is_featured: true,
    is_published: true,
    is_demo: true,
    verification_status: "verified",
    created_by: null,
    created_at: "2026-11-01T10:00:00.000Z",
    updated_at: "2026-11-01T10:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    title: "Pragati Women in STEM Fellowship",
    provider: "AICTE & Foundation Partners",
    provider_type: "Government",
    description:
      "Encourages female students entering diploma and undergraduate engineering, technology, and science programmes.",
    benefits: "₹50,000 per annum towards tuition, laptop, and study materials.",
    amount: 50000,
    amount_note: "Annual grant for up to 4 years",
    education_levels: ["Diploma", "Undergraduate"],
    states: [],
    categories: [],
    genders: ["Female"],
    income_limit: 800000,
    min_score: 65,
    disability_only: false,
    eligibility_criteria:
      "Open to female students admitted to AICTE-approved technical diploma or degree courses with family income under ₹8,00,000.",
    required_documents: [
      "Marksheet",
      "Income Certificate",
      "Admission Proof",
      "Identity Proof",
      "Photograph",
    ],
    deadline: "2027-02-15",
    official_link: "https://scholarships.gov.in",
    is_featured: true,
    is_published: true,
    is_demo: true,
    verification_status: "verified",
    created_by: null,
    created_at: "2026-11-05T10:00:00.000Z",
    updated_at: "2026-11-05T10:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    title: "Vidya Jyoti Foundation Excellence Award",
    provider: "Vidya Jyoti Charitable Trust",
    provider_type: "NGO",
    description:
      "Need-and-merit scholarship helping high-achieving Class 11-12 and undergraduate students cover hostel and tuition fees.",
    benefits: "Covers up to ₹75,000 in tuition and academic mentorship.",
    amount: 75000,
    amount_note: "One-time annual award with mentorship",
    education_levels: ["Class 11-12", "Undergraduate"],
    states: ["Maharashtra", "Karnataka", "Tamil Nadu", "Delhi"],
    categories: [],
    genders: [],
    income_limit: 500000,
    min_score: 80,
    disability_only: false,
    eligibility_criteria:
      "Students studying in Maharashtra, Karnataka, Tamil Nadu, or Delhi with minimum 80% score and family income below ₹5,00,000.",
    required_documents: [
      "Marksheet",
      "Income Certificate",
      "Domicile Certificate",
      "Admission Proof",
    ],
    deadline: "2027-01-25",
    official_link: "https://scholarships.gov.in",
    is_featured: true,
    is_published: true,
    is_demo: true,
    verification_status: "verified",
    created_by: null,
    created_at: "2026-11-10T10:00:00.000Z",
    updated_at: "2026-11-10T10:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    title: "Future Innovators Corporate Scholarship",
    provider: "TechBridge India CSR",
    provider_type: "Private",
    description:
      "Supports undergraduate and postgraduate students pursuing computer science, data science, and applied engineering.",
    benefits: "₹1,00,000 tuition grant plus summer internship opportunity.",
    amount: 100000,
    amount_note: "Includes industry mentorship",
    education_levels: ["Undergraduate", "Postgraduate"],
    states: [],
    categories: [],
    genders: [],
    income_limit: 600000,
    min_score: 70,
    disability_only: false,
    eligibility_criteria:
      "Students with 70%+ or equivalent CGPA enrolled in STEM courses and family income up to ₹6,00,000.",
    required_documents: ["Marksheet", "Income Certificate", "Admission Proof", "Bank Passbook"],
    deadline: "2027-04-30",
    official_link: "https://scholarships.gov.in",
    is_featured: false,
    is_published: true,
    is_demo: true,
    verification_status: "verified",
    created_by: null,
    created_at: "2026-11-14T10:00:00.000Z",
    updated_at: "2026-11-14T10:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    title: "Saksham Empowerment Scholarship",
    provider: "Department of Empowerment of PwD",
    provider_type: "Government",
    description:
      "Dedicated financial support for students with recognised disabilities pursuing higher secondary, diploma, or degree courses.",
    benefits: "₹50,000 per year plus assistive device allowance.",
    amount: 50000,
    amount_note: "Direct benefit transfer to student bank account",
    education_levels: ["Class 11-12", "Diploma", "Undergraduate", "Postgraduate"],
    states: [],
    categories: [],
    genders: [],
    income_limit: 600000,
    min_score: 55,
    disability_only: true,
    eligibility_criteria:
      "Applicants with a benchmark disability certificate (40% or more) and annual family income not exceeding ₹6,00,000.",
    required_documents: [
      "Identity Proof",
      "Income Certificate",
      "Marksheet",
      "Admission Proof",
      "Other",
    ],
    deadline: "2027-05-15",
    official_link: "https://scholarships.gov.in",
    is_featured: false,
    is_published: true,
    is_demo: true,
    verification_status: "verified",
    created_by: null,
    created_at: "2026-11-18T10:00:00.000Z",
    updated_at: "2026-11-18T10:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    title: "University Doctoral Research Fellowship",
    provider: "National Research University Consortium",
    provider_type: "University",
    description:
      "Fellowship for postgraduate and PhD scholars conducting original research in sciences, humanities, or social sciences.",
    benefits: "Monthly stipend and annual research contingency grant.",
    amount: 120000,
    amount_note: "₹10,000/month fellowship grant",
    education_levels: ["Postgraduate", "PhD"],
    states: [],
    categories: [],
    genders: [],
    income_limit: null,
    min_score: 75,
    disability_only: false,
    eligibility_criteria:
      "Open to full-time postgraduate and doctoral scholars with a strong academic record (75%+).",
    required_documents: ["Marksheet", "Admission Proof", "Identity Proof"],
    deadline: "2026-11-01",
    official_link: "https://scholarships.gov.in",
    is_featured: false,
    is_published: true,
    is_demo: true,
    verification_status: "pending",
    created_by: null,
    created_at: "2026-10-15T10:00:00.000Z",
    updated_at: "2026-10-15T10:00:00.000Z",
  },
];

const memoryStorage = new Map<string, string>();

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw =
      typeof window !== "undefined" ? window.localStorage.getItem(key) : memoryStorage.get(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  const serialized = JSON.stringify(value);
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(key, serialized);
    } else {
      memoryStorage.set(key, serialized);
    }
  } catch {
    memoryStorage.set(key, serialized);
  }
}

const KEYS = {
  users: "scholarsmart_mock_users",
  session: "scholarsmart_mock_session",
  profiles: "scholarsmart_mock_profiles",
  applications: "scholarsmart_mock_applications",
} as const;

function buildSession(u: StoredUser): Session {
  const user: User = {
    id: u.id,
    email: u.email,
    app_metadata: { provider: "email", providers: ["email"] },
    user_metadata: { full_name: u.fullName },
    aud: "authenticated",
    created_at: u.createdAt,
  };
  return {
    access_token: `mock-token-${u.id}`,
    refresh_token: `mock-refresh-${u.id}`,
    expires_in: 3600 * 24,
    expires_at: Math.floor(Date.now() / 1000) + 3600 * 24,
    token_type: "bearer",
    user,
  };
}

function defaultProfile(u: StoredUser): ProfileRow {
  const now = new Date().toISOString();
  return {
    id: u.id,
    full_name: u.fullName,
    email: u.email,
    phone: null,
    date_of_birth: null,
    gender: null,
    state: null,
    district: null,
    institution: null,
    course: null,
    education_level: null,
    year_of_study: null,
    family_income: null,
    academic_score: null,
    score_type: "percentage",
    category: null,
    is_disabled: false,
    skills: [],
    preferences: [],
    is_active: true,
    created_at: u.createdAt,
    updated_at: now,
  };
}

function makeUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `mock-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

type QueryResult<T> = { data: T; error: Error | null };

class MockQueryBuilder<T> implements PromiseLike<QueryResult<T>> {
  private readonly execute: () => QueryResult<T>;
  private filters: Array<{ col: string; val: unknown }> = [];
  private orderCol: string | null = null;
  private orderAsc = true;
  private singleMode: "none" | "maybe" | "single" = "none";

  constructor(
    private readonly handler: (opts: {
      filters: Array<{ col: string; val: unknown }>;
      orderCol: string | null;
      orderAsc: boolean;
      singleMode: "none" | "maybe" | "single";
    }) => QueryResult<T>,
  ) {
    this.execute = () =>
      this.handler({
        filters: this.filters,
        orderCol: this.orderCol,
        orderAsc: this.orderAsc,
        singleMode: this.singleMode,
      });
  }

  select(_columns?: string): this {
    return this;
  }

  eq(col: string, val: unknown): this {
    this.filters.push({ col, val });
    return this;
  }

  order(col: string, opts?: { ascending?: boolean }): this {
    this.orderCol = col;
    this.orderAsc = opts?.ascending ?? true;
    return this;
  }

  maybeSingle(): PromiseLike<QueryResult<T>> {
    this.singleMode = "maybe";
    return this;
  }

  single(): PromiseLike<QueryResult<T>> {
    this.singleMode = "single";
    return this;
  }

  then<TResult1 = QueryResult<T>, TResult2 = never>(
    onfulfilled?: ((value: QueryResult<T>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    return Promise.resolve(this.execute()).then(onfulfilled, onrejected);
  }
}

type AuthListener = (event: AuthChangeEvent, session: Session | null) => void;
const authListeners = new Set<AuthListener>();

function notifyAuth(event: AuthChangeEvent, session: Session | null) {
  for (const listener of authListeners) {
    try {
      listener(event, session);
    } catch (err) {
      console.error("[MockSupabase] Auth listener error:", err);
    }
  }
}

function getDemoUsers(): StoredUser[] {
  const existing = readStorage<StoredUser[]>(KEYS.users, []);
  if (existing.length > 0) return existing;
  const demoUser: StoredUser = {
    id: "22222222-2222-4222-8222-222222222201",
    email: "student@scholarsmart.demo",
    password: "password123",
    fullName: "Demo Student",
    createdAt: "2026-11-01T10:00:00.000Z",
  };
  writeStorage(KEYS.users, [demoUser]);
  const profiles = readStorage<Record<string, ProfileRow>>(KEYS.profiles, {});
  if (!profiles[demoUser.id]) {
    profiles[demoUser.id] = {
      ...defaultProfile(demoUser),
      education_level: "Undergraduate",
      state: "Maharashtra",
      category: "General",
      gender: "Female",
      institution: "Pune Institute of Technology",
      course: "B.Tech Computer Science",
      family_income: 350000,
      academic_score: 84,
      score_type: "percentage",
    };
    writeStorage(KEYS.profiles, profiles);
  }
  return [demoUser];
}

export function createMockSupabaseClient() {
  getDemoUsers();

  const auth = {
    async getSession(): Promise<{ data: { session: Session | null }; error: null }> {
      const session = readStorage<Session | null>(KEYS.session, null);
      return { data: { session }, error: null };
    },

    onAuthStateChange(callback: AuthListener) {
      authListeners.add(callback);
      return {
        data: {
          subscription: {
            unsubscribe: () => {
              authListeners.delete(callback);
            },
          },
        },
      };
    },

    async signInWithPassword(credentials: { email: string; password: string }) {
      const users = getDemoUsers();
      const email = credentials.email.trim().toLowerCase();
      const found = users.find((u) => u.email.toLowerCase() === email);
      if (!found || found.password !== credentials.password) {
        return {
          data: { user: null, session: null },
          error: new Error("Invalid email or password"),
        };
      }
      const session = buildSession(found);
      writeStorage(KEYS.session, session);
      notifyAuth("SIGNED_IN", session);
      return { data: { user: session.user, session }, error: null };
    },

    async signUp(params: {
      email: string;
      password: string;
      options?: { data?: { full_name?: string } };
    }) {
      const users = getDemoUsers();
      const email = params.email.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === email)) {
        return {
          data: { user: null, session: null },
          error: new Error("An account with this email already exists"),
        };
      }
      const newUser: StoredUser = {
        id: makeUuid(),
        email,
        password: params.password,
        fullName: params.options?.data?.full_name?.trim() || "Student",
        createdAt: new Date().toISOString(),
      };
      writeStorage(KEYS.users, [...users, newUser]);

      const profiles = readStorage<Record<string, ProfileRow>>(KEYS.profiles, {});
      profiles[newUser.id] = defaultProfile(newUser);
      writeStorage(KEYS.profiles, profiles);

      const session = buildSession(newUser);
      writeStorage(KEYS.session, session);
      notifyAuth("SIGNED_IN", session);
      return { data: { user: session.user, session }, error: null };
    },

    async signOut() {
      writeStorage(KEYS.session, null);
      notifyAuth("SIGNED_OUT", null);
      return { error: null };
    },

    async resetPasswordForEmail(_email: string, _options?: unknown) {
      return { data: {}, error: null };
    },

    async updateUser(attrs: { password?: string }) {
      const session = readStorage<Session | null>(KEYS.session, null);
      if (!session) {
        return { data: { user: null }, error: new Error("Not signed in") };
      }
      if (attrs.password) {
        const users = getDemoUsers();
        const updated = users.map((u) =>
          u.id === session.user.id ? { ...u, password: attrs.password! } : u,
        );
        writeStorage(KEYS.users, updated);
      }
      notifyAuth("USER_UPDATED", session);
      return { data: { user: session.user }, error: null };
    },

    async getClaims(_token: string) {
      const session = readStorage<Session | null>(KEYS.session, null);
      if (!session) {
        return { data: null, error: new Error("Unauthorized") };
      }
      return { data: { claims: { sub: session.user.id } }, error: null };
    },
  };

  function applyQuery<T extends Record<string, unknown>>(
    rows: T[],
    opts: {
      filters: Array<{ col: string; val: unknown }>;
      orderCol: string | null;
      orderAsc: boolean;
      singleMode: "none" | "maybe" | "single";
    },
  ): QueryResult<unknown> {
    let result = rows.filter((row) => opts.filters.every((f) => row[f.col] === f.val));
    if (opts.orderCol) {
      const col = opts.orderCol;
      const asc = opts.orderAsc;
      result = [...result].sort((a, b) => {
        const av = String(a[col] ?? "");
        const bv = String(b[col] ?? "");
        return asc ? av.localeCompare(bv) : bv.localeCompare(av);
      });
    }
    if (opts.singleMode !== "none") {
      return { data: result[0] ?? null, error: null };
    }
    return { data: result, error: null };
  }

  function from(table: string) {
    if (table === "scholarships") {
      return {
        select: (_cols?: string) =>
          new MockQueryBuilder((opts) =>
            applyQuery(SEEDED_SCHOLARSHIPS as unknown as Record<string, unknown>[], opts),
          ),
      };
    }

    if (table === "profiles") {
      return {
        select: (_cols?: string) =>
          new MockQueryBuilder((opts) => {
            const map = readStorage<Record<string, ProfileRow>>(KEYS.profiles, {});
            return applyQuery(Object.values(map) as unknown as Record<string, unknown>[], opts);
          }),
        update: (patch: Partial<ProfileRow>) =>
          new MockQueryBuilder((opts) => {
            const map = readStorage<Record<string, ProfileRow>>(KEYS.profiles, {});
            const idFilter = opts.filters.find((f) => f.col === "id")?.val;
            if (typeof idFilter === "string" && map[idFilter]) {
              map[idFilter] = {
                ...map[idFilter],
                ...patch,
                updated_at: new Date().toISOString(),
              };
              writeStorage(KEYS.profiles, map);
              return { data: map[idFilter], error: null };
            }
            return { data: null, error: new Error("Profile not found") };
          }),
      };
    }

    if (table === "applications") {
      return {
        select: (_cols?: string) =>
          new MockQueryBuilder((opts) => {
            const apps = readStorage<ApplicationRow[]>(KEYS.applications, []);
            const enriched: ApplicationWithScholarship[] = apps.map((app) => {
              const s = SEEDED_SCHOLARSHIPS.find((item) => item.id === app.scholarship_id);
              return {
                ...app,
                scholarships: s
                  ? {
                      id: s.id,
                      title: s.title,
                      provider: s.provider,
                      deadline: s.deadline,
                      amount: s.amount,
                      official_link: s.official_link,
                    }
                  : null,
              };
            });
            return applyQuery(enriched as unknown as Record<string, unknown>[], opts);
          }),
        upsert: async (
          row: { user_id: string; scholarship_id: string; status?: string },
          _opts?: { onConflict?: string },
        ) => {
          const apps = readStorage<ApplicationRow[]>(KEYS.applications, []);
          const now = new Date().toISOString();
          const idx = apps.findIndex(
            (a) => a.user_id === row.user_id && a.scholarship_id === row.scholarship_id,
          );
          if (idx >= 0 && apps[idx]) {
            apps[idx] = {
              ...apps[idx],
              status: row.status ?? apps[idx].status,
              updated_at: now,
            };
          } else {
            apps.push({
              id: makeUuid(),
              user_id: row.user_id,
              scholarship_id: row.scholarship_id,
              status: row.status ?? "not_started",
              applied_date: null,
              reminder_date: null,
              notes: "",
              created_at: now,
              updated_at: now,
            });
          }
          writeStorage(KEYS.applications, apps);
          return { data: row, error: null };
        },
        update: (patch: Partial<ApplicationRow>) =>
          new MockQueryBuilder((opts) => {
            const apps = readStorage<ApplicationRow[]>(KEYS.applications, []);
            const idFilter = opts.filters.find((f) => f.col === "id")?.val;
            const updated = apps.map((a) =>
              a.id === idFilter ? { ...a, ...patch, updated_at: new Date().toISOString() } : a,
            );
            writeStorage(KEYS.applications, updated);
            return { data: updated.find((a) => a.id === idFilter) ?? null, error: null };
          }),
      };
    }

    return {
      select: () => new MockQueryBuilder(() => ({ data: [], error: null })),
    };
  }

  async function rpc(_fn: string, _args?: Record<string, unknown>) {
    return { data: false, error: null };
  }

  return { auth, from, rpc };
}
