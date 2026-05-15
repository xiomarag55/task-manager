import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

function passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
  const v = control.value ?? '';
  if (!v) return null;
  const ok = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(v);
  return ok ? null : { passwordStrength: true };
}

type Tab = 'login' | 'register';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <!-- ===== FULL-SCREEN WRAPPER ===== -->
    <div class="min-h-screen bg-void-900 flex items-center justify-center px-4 relative overflow-hidden">

      <!-- Background gradient orbs -->
      <div class="pointer-events-none absolute inset-0 bg-gradient-auth"></div>

      <!-- Grid pattern -->
      <div class="pointer-events-none absolute inset-0 bg-grid-dark opacity-100"></div>

      <!-- Floating accent shapes -->
      <div class="pointer-events-none absolute -top-40 -left-40 w-96 h-96
                  bg-neon-purple/[0.06] rounded-full blur-3xl"></div>
      <div class="pointer-events-none absolute -bottom-40 -right-20 w-80 h-80
                  bg-neon-cyan/[0.05] rounded-full blur-3xl"></div>

      <!-- ===== CARD ===== -->
      <div class="relative w-full max-w-md animate-slide-up">

        <!-- Top brand bar -->
        <div class="text-center mb-8">
          <div class="inline-flex items-center gap-2 mb-3">
            <span class="w-2 h-2 rounded-full bg-neon-cyan animate-pulse-neon"></span>
            <span class="font-mono text-[10px] text-neon-cyan/70 tracking-[0.3em] uppercase">
              SYSTEM ONLINE
            </span>
            <span class="w-2 h-2 rounded-full bg-neon-cyan animate-pulse-neon"></span>
          </div>
          <h1 class="text-4xl font-bold tracking-tight text-white text-glow-purple">
            TASK<span class="text-neon-cyan text-glow-cyan">MGR</span>
          </h1>
          <p class="mt-1 font-mono text-xs text-void-500 tracking-widest">
            // PRODUCTIVITY TERMINAL v2.0
          </p>
        </div>

        <!-- Glass card -->
        <div class="bg-void-800/70 backdrop-blur-xl border border-white/[0.08]
                    rounded-2xl p-8 shadow-modal">

          <!-- Tab switcher -->
          <div class="flex gap-1 bg-void-950 rounded-xl p-1 mb-8">
            @for (tab of tabs; track tab.id) {
              <button
                (click)="setTab(tab.id)"
                class="flex-1 py-2.5 rounded-lg text-sm font-semibold tracking-widest uppercase
                       transition-all duration-200"
                [class.tab-active]="activeTab() === tab.id"
                [class.tab-inactive]="activeTab() !== tab.id">
                {{ tab.label }}
              </button>
            }
          </div>

          <!-- ===== LOGIN FORM ===== -->
          @if (activeTab() === 'login') {
            <form [formGroup]="loginForm" (ngSubmit)="onLogin()" class="space-y-5 animate-fade-in">
              <div>
                <label class="retro-label">&gt;_ EMAIL ADDRESS</label>
                <input formControlName="email" type="email" class="input-retro"
                       placeholder="user@domain.com" autocomplete="email">
                @if (loginForm.get('email')?.invalid && loginForm.get('email')?.touched) {
                  <p class="mt-1.5 font-mono text-[11px] text-neon-red">
                    !! INVALID EMAIL FORMAT
                  </p>
                }
              </div>

              <div>
                <label class="retro-label">&gt;_ PASSWORD</label>
                <div class="relative">
                  <input formControlName="password"
                         [type]="showPassword() ? 'text' : 'password'"
                         class="input-retro pr-11"
                         placeholder="••••••••" autocomplete="current-password">
                  <button type="button" (click)="showPassword.set(!showPassword())"
                          class="absolute right-3 top-1/2 -translate-y-1/2
                                 text-void-500 hover:text-neon-cyan transition-colors duration-150 cursor-pointer">
                    @if (showPassword()) {
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                              d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"/>
                      </svg>
                    } @else {
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                              d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                      </svg>
                    }
                  </button>
                </div>
                @if (loginForm.get('password')?.invalid && loginForm.get('password')?.touched) {
                  <p class="mt-1.5 font-mono text-[11px] text-neon-red">!! PASSWORD REQUIRED</p>
                }
              </div>

              <!-- API error -->
              @if (apiError()) {
                <div class="flex items-start gap-2 px-4 py-3 bg-neon-red/10 border border-neon-red/20
                            rounded-xl animate-fade-in">
                  <span class="font-mono text-neon-red text-sm">!!</span>
                  <p class="font-mono text-xs text-neon-red">{{ apiError() }}</p>
                </div>
              }

              <button type="submit" [disabled]="loading()" class="btn-primary mt-2">
                @if (loading()) {
                  <span class="flex items-center justify-center gap-2">
                    <svg class="w-4 h-4 animate-spin-slow" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                      <path class="opacity-75" fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    AUTHENTICATING...
                  </span>
                } @else {
                  → ENTER SYSTEM
                }
              </button>
            </form>
          }

          <!-- ===== REGISTER FORM ===== -->
          @if (activeTab() === 'register') {
            <form [formGroup]="registerForm" (ngSubmit)="onRegister()" class="space-y-4 animate-fade-in">
              <div>
                <label class="retro-label">&gt;_ USERNAME</label>
                <input formControlName="username" type="text" class="input-retro"
                       placeholder="handle_01" autocomplete="username">
                @if (registerForm.get('username')?.invalid && registerForm.get('username')?.touched) {
                  <p class="mt-1.5 font-mono text-[11px] text-neon-red">
                    !! 3–50 CHARS, LETTERS/NUMBERS/UNDERSCORES ONLY
                  </p>
                }
              </div>

              <div>
                <label class="retro-label">&gt;_ EMAIL ADDRESS</label>
                <input formControlName="email" type="email" class="input-retro"
                       placeholder="user@domain.com" autocomplete="email">
                @if (registerForm.get('email')?.invalid && registerForm.get('email')?.touched) {
                  <p class="mt-1.5 font-mono text-[11px] text-neon-red">
                    !! INVALID EMAIL FORMAT
                  </p>
                }
              </div>

              <div>
                <label class="retro-label">&gt;_ PASSWORD</label>
                <div class="relative">
                  <input formControlName="password"
                         [type]="showPassword() ? 'text' : 'password'"
                         class="input-retro pr-11"
                         placeholder="Min 8 · A-Z · 0-9 · @$!%*?&"
                         autocomplete="new-password">
                  <button type="button" (click)="showPassword.set(!showPassword())"
                          class="absolute right-3 top-1/2 -translate-y-1/2
                                 text-void-500 hover:text-neon-cyan transition-colors duration-150 cursor-pointer">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                            d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                  </button>
                </div>

                <!-- Password strength indicator -->
                @if (registerForm.get('password')?.value) {
                  <div class="mt-2 grid grid-cols-4 gap-1">
                    @for (bar of passwordBars(); track $index) {
                      <div class="h-1 rounded-full transition-all duration-300"
                           [class]="bar"></div>
                    }
                  </div>
                  <p class="mt-1 font-mono text-[10px]" [class]="strengthLabel().color">
                    {{ strengthLabel().text }}
                  </p>
                }
                @if (registerForm.get('password')?.hasError('passwordStrength') && registerForm.get('password')?.touched) {
                  <p class="mt-1.5 font-mono text-[11px] text-neon-red">
                    !! 8+ CHARS · UPPERCASE · NUMBER · SPECIAL (&#64;$!%*?&)
                  </p>
                }
              </div>

              <!-- API error / success -->
              @if (apiError()) {
                <div class="flex items-start gap-2 px-4 py-3 bg-neon-red/10 border border-neon-red/20
                            rounded-xl animate-fade-in">
                  <span class="font-mono text-neon-red text-sm">!!</span>
                  <p class="font-mono text-xs text-neon-red">{{ apiError() }}</p>
                </div>
              }
              @if (successMsg()) {
                <div class="flex items-start gap-2 px-4 py-3 bg-neon-green/10 border border-neon-green/20
                            rounded-xl animate-fade-in">
                  <span class="font-mono text-neon-green text-sm">✓</span>
                  <p class="font-mono text-xs text-neon-green">{{ successMsg() }}</p>
                </div>
              }

              <button type="submit" [disabled]="loading()" class="btn-primary mt-2">
                @if (loading()) {
                  <span class="flex items-center justify-center gap-2">
                    <svg class="w-4 h-4 animate-spin-slow" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                      <path class="opacity-75" fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    CREATING ACCOUNT...
                  </span>
                } @else {
                  + CREATE ACCOUNT
                }
              </button>
            </form>
          }

          <!-- Footer -->
          <div class="mt-6 pt-6 border-t border-white/[0.05] text-center">
            <p class="font-mono text-[10px] text-void-500 tracking-wider">
              @if (activeTab() === 'login') {
                NO ACCOUNT?&nbsp;
                <button (click)="setTab('register')"
                        class="text-neon-cyan hover:text-white transition-colors cursor-pointer">
                  REGISTER NOW →
                </button>
              } @else {
                HAVE AN ACCOUNT?&nbsp;
                <button (click)="setTab('login')"
                        class="text-neon-cyan hover:text-white transition-colors cursor-pointer">
                  LOGIN →
                </button>
              }
            </p>
          </div>
        </div>

        <!-- Bottom system info -->
        <p class="mt-4 text-center font-mono text-[10px] text-void-600 tracking-widest">
          // SECURE · ENCRYPTED · STATELESS JWT
        </p>
      </div>
    </div>
  `,
})
export class AuthComponent {
  readonly tabs = [
    { id: 'login'    as const, label: 'LOGIN'    },
    { id: 'register' as const, label: 'REGISTER' },
  ];

  activeTab   = signal<Tab>('login');
  loading     = signal(false);
  apiError    = signal('');
  successMsg  = signal('');
  showPassword = signal(false);

  loginForm = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  registerForm = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50),
                    Validators.pattern('^[a-zA-Z0-9_]+$')]],
    email:    ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, passwordStrengthValidator]],
  });

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  setTab(tab: Tab): void {
    this.activeTab.set(tab);
    this.apiError.set('');
    this.successMsg.set('');
  }

  onLogin(): void {
    if (this.loginForm.invalid) { this.loginForm.markAllAsTouched(); return; }
    this.loading.set(true);
    this.apiError.set('');
    const { email, password } = this.loginForm.value as { email: string; password: string };
    this.auth.login({ email, password }).subscribe({
      next: () => { this.loading.set(false); this.router.navigate(['/tasks']); },
      error: (err) => {
        this.loading.set(false);
        this.apiError.set(this.parseError(err, 'LOGIN FAILED — CHECK CREDENTIALS'));
      },
    });
  }

  onRegister(): void {
    if (this.registerForm.invalid) { this.registerForm.markAllAsTouched(); return; }
    this.loading.set(true);
    this.apiError.set('');
    this.successMsg.set('');
    const { username, email, password } = this.registerForm.value as
      { username: string; email: string; password: string };
    this.auth.register({ username, email, password }).subscribe({
      next: () => {
        this.loading.set(false);
        this.successMsg.set('ACCOUNT CREATED — REDIRECTING TO LOGIN...');
        this.registerForm.reset();
        setTimeout(() => this.setTab('login'), 1800);
      },
      error: (err) => {
        this.loading.set(false);
        this.apiError.set(this.parseError(err, 'REGISTRATION FAILED'));
      },
    });
  }

  private parseError(err: any, fallback: string): string {
    if (err?.status === 0) {
      return 'CANNOT REACH BACKEND — MAKE SURE http://localhost:8080 IS RUNNING';
    }
    if (err?.status === 409) {
      return err?.error?.message ?? 'EMAIL OR USERNAME ALREADY EXISTS';
    }
    if (err?.status === 400) {
      const fields = err?.error?.errors;
      if (fields?.length) return fields.map((f: any) => f.message).join(' · ');
      return err?.error?.message ?? 'INVALID DATA';
    }
    if (err?.status === 401) return 'INVALID CREDENTIALS';
    return err?.error?.message ?? fallback;
  }

  passwordBars(): string[] {
    const p = this.registerForm.get('password')?.value ?? '';
    const score = this.calcStrength(p);
    const colors = ['bg-neon-red', 'bg-neon-yellow', 'bg-neon-cyan', 'bg-neon-green'];
    return Array.from({ length: 4 }, (_, i) =>
      i < score ? colors[Math.min(score - 1, 3)] : 'bg-void-700'
    );
  }

  strengthLabel(): { text: string; color: string } {
    const p = this.registerForm.get('password')?.value ?? '';
    const s = this.calcStrength(p);
    const labels = [
      { text: '', color: '' },
      { text: 'WEAK',   color: 'text-neon-red' },
      { text: 'FAIR',   color: 'text-neon-yellow' },
      { text: 'GOOD',   color: 'text-neon-cyan' },
      { text: 'STRONG', color: 'text-neon-green' },
    ];
    return labels[s] ?? labels[0];
  }

  private calcStrength(p: string): number {
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8)         s++;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
    if (/\d/.test(p))          s++;
    if (/[@$!%*?&]/.test(p))   s++;
    return s;
  }
}
