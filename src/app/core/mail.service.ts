import { Injectable } from '@angular/core';

import { MAIL, SITE } from './site.config';

export interface ContactInfo {
  email: string;
  company: string;
  phone: string;
}

export interface FaqAnswer {
  question: string;
  answer: string;
}

@Injectable({ providedIn: 'root' })
export class MailService {
  async sendAnswers(contact: ContactInfo, answers: FaqAnswer[]): Promise<void> {
    const response = await fetch(MAIL.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(this.buildPayload(contact, answers)),
    });
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message ?? 'Envoi impossible');
    }
  }

  private buildPayload(contact: ContactInfo, answers: FaqAnswer[]) {
    return {
      access_key: MAIL.accessKey,
      subject: `Nouvelles réponses au questionnaire : ${contact.company}`,
      from_name: SITE.name,
      // Web3Forms l'utilise comme adresse de réponse : l'agence peut répondre directement au visiteur
      email: contact.email,
      // Ces champs supplémentaires apparaissent tels quels dans l'email reçu
      entreprise: contact.company,
      telephone: contact.phone,
      message: this.formatAnswers(answers),
    };
  }

  // Met en forme le corps du mail : « 1. Question » puis « → réponse », séparés par une ligne vide
  private formatAnswers(answers: FaqAnswer[]): string {
    return answers
      // Une question facultative laissée vide apparaît « Non renseigné » plutôt qu'un blanc
      .map(({ question, answer }, index) => `${index + 1}. ${question}\n→ ${answer.trim() || 'Non renseigné'}`)
      .join('\n\n');
  }
}
