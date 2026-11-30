import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { FAQ_QUESTIONS } from '../../core/faq.data';
import { MailService } from '../../core/mail.service';
import { PageState } from '../../core/page-state';
import { SITE } from '../../core/site.config';

type SendStatus = 'idle' | 'sending' | 'sent' | 'error';

// Accepte « +225 07 57 12 29 16 », « 0757122916 », « (225) 07-57-12-29-16 »…
const PHONE_PATTERN = /^\+?[0-9 ().-]{8,20}$/;

type ContactField = 'company' | 'phone' | 'email';

// Champs d'identification affichés à la dernière étape ; le gabarit les parcourt avec une boucle
const CONTACT_FIELDS: { name: ContactField; label: string; type: string; autocomplete: string; placeholder: string; error: string }[] = [
  {
    name: 'company',
    label: 'Nom de l’entreprise',
    type: 'text',
    autocomplete: 'organization',
    placeholder: 'Votre entreprise',
    error: 'Merci d’indiquer le nom de votre entreprise.',
  },
  {
    name: 'phone',
    label: 'Numéro de téléphone',
    type: 'tel',
    autocomplete: 'tel',
    placeholder: '+225 00 00 00 00 00',
    error: 'Merci de saisir un numéro de téléphone valide.',
  },
  {
    name: 'email',
    label: 'Adresse email',
    type: 'email',
    autocomplete: 'email',
    placeholder: 'vous@exemple.com',
    error: 'Merci de saisir une adresse email valide.',
  },
];

@Component({
  selector: 'app-faq',
  imports: [ReactiveFormsModule],
  templateUrl: './faq.html',
})
export class Faq {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly mail = inject(MailService);
  private readonly pageState = inject(PageState);

  protected readonly questions = FAQ_QUESTIONS;
  protected readonly contactFields = CONTACT_FIELDS;
  protected readonly recipient = SITE.email;
  protected readonly status = signal<SendStatus>('idle');

  // Étapes : une par question, puis une dernière pour les coordonnées de l'entreprise
  protected readonly step = signal(0);
  protected readonly totalSteps = FAQ_QUESTIONS.length + 1;
  protected readonly isContactStep = computed(() => this.step() === this.questions.length);
  protected readonly isFirstStep = computed(() => this.step() === 0);
  // La barre se remplit à mesure que le visiteur avance ; elle est pleine sur la dernière étape
  protected readonly progress = computed(() => Math.round(((this.step() + 1) / this.totalSteps) * 100));

  constructor() {
    // En quittant la page, le drone et la caméra du fond reviennent pour le reste du site
    inject(DestroyRef).onDestroy(() => this.pageState.hideDecor.set(false));
  }

  protected readonly form = this.fb.group({
    company: ['', Validators.required],
    phone: ['', [Validators.required, Validators.pattern(PHONE_PATTERN)]],
    email: ['', [Validators.required, Validators.email]],
    // Chaque question garde la liste des options cochées ; elle n'est obligatoire que si la question l'est
    answers: this.fb.array(
      FAQ_QUESTIONS.map(question => this.fb.control<string[]>([], question.required ? Validators.required : [])),
    ),
    // Texte libre de chaque question (utilisé seulement si son option « autre » est cochée)
    others: this.fb.array(FAQ_QUESTIONS.map(() => this.fb.control(''))),
    // Champ piège invisible : seuls les robots le remplissent
    website: [''],
  });

  protected isSelected(questionIndex: number, option: string): boolean {
    return this.form.controls.answers.at(questionIndex).value.includes(option);
  }

  // Coche l'option si elle ne l'est pas, la décoche sinon
  protected toggle(questionIndex: number, option: string): void {
    const control = this.form.controls.answers.at(questionIndex);
    const selected = control.value;
    const nowSelected = !selected.includes(option);
    control.setValue(nowSelected ? [...selected, option] : selected.filter(item => item !== option));
    control.markAsTouched();
    // Option « autre » décochée : on efface le texte saisi
    if (!nowSelected && option === this.questions[questionIndex].otherOption) {
      this.form.controls.others.at(questionIndex).reset('');
    }
  }

  // Vrai quand l'option « autre » de la question est cochée : le champ texte s'affiche
  protected isOtherSelected(questionIndex: number): boolean {
    const otherOption = this.questions[questionIndex].otherOption;
    return !!otherOption && this.isSelected(questionIndex, otherOption);
  }

  // Erreur du champ texte : visible seulement s'il est affiché, vide et touché
  protected showOtherError(questionIndex: number): boolean {
    const control = this.form.controls.others.at(questionIndex);
    return this.isOtherSelected(questionIndex) && !control.value.trim() && control.touched;
  }

  // Une question est invalide si elle est obligatoire et vide, ou si « autre » est coché sans texte
  private stepInvalid(questionIndex: number): boolean {
    if (this.form.controls.answers.at(questionIndex).invalid) return true;
    return this.isOtherSelected(questionIndex) && !this.form.controls.others.at(questionIndex).value.trim();
  }

  // Passe à l'étape suivante, mais seulement si la question en cours est valide
  protected next(): void {
    const index = this.step();
    if (this.stepInvalid(index)) {
      this.form.controls.answers.at(index).markAsTouched();
      this.form.controls.others.at(index).markAsTouched();
      return;
    }
    this.step.update(value => Math.min(value + 1, this.totalSteps - 1));
  }

  protected back(): void {
    this.step.update(value => Math.max(value - 1, 0));
  }

  protected async submit(): Promise<void> {
    // La touche Entrée sur une question fait avancer au lieu d'envoyer
    if (!this.isContactStep()) {
      this.next();
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      // Une question obligatoire est restée vide : on y ramène le visiteur
      const missing = this.questions.findIndex((_, index) => this.stepInvalid(index));
      if (missing >= 0) this.step.set(missing);
      return;
    }
    // Un robot a rempli le piège : on fait comme si c'était envoyé, sans rien envoyer
    if (this.form.controls.website.value) {
      this.markSent();
      return;
    }
    await this.send();
  }

  // Affiche l'erreur d'un champ seulement après que le visiteur l'a touché
  protected showError(control: { invalid: boolean; touched: boolean }): boolean {
    return control.invalid && control.touched;
  }

  // Affiche le remerciement et cache les images décoratives du fond
  private markSent(): void {
    this.status.set('sent');
    this.pageState.hideDecor.set(true);
  }

  private async send(): Promise<void> {
    this.status.set('sending');
    try {
      const { company, phone, email } = this.form.getRawValue();
      await this.mail.sendAnswers({ company, phone, email }, this.buildAnswers());
      this.markSent();
      this.form.reset();
      this.step.set(0);
    } catch {
      this.status.set('error');
    }
  }

  // Associe chaque question à ses options cochées, dans le même ordre
  private buildAnswers() {
    const selections = this.form.controls.answers.value;
    const others = this.form.controls.others.value;
    return this.questions.map((question, index) => ({
      question: question.text,
      // L'option « autre » part avec le texte saisi : « Autre domaine : Immobilier »
      answer: selections[index]
        .map(option => (option === question.otherOption ? `${option} : ${others[index].trim()}` : option))
        .join(', '),
    }));
  }
}