export interface Profile {
  name: string;
  tagline: string;
  introduction: string;
  email: string;
  resume: string;
}

export const profile: Profile = {
  name: 'Udit Agarwal',
  tagline: 'Curiosity, made tangible.',
  introduction: 'Engineering student exploring artificial intelligence, software engineering and creative computation. I build systems, investigate ideas and turn curiosity into working products.',
  email: import.meta.env.REVIEW_EMAIL ?? '',
  resume: import.meta.env.REVIEW_RESUME ?? '',
};
