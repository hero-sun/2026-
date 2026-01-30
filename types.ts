
export interface Participant {
  id: string;
  name: string;
  avatar?: string;
}

export enum DrawStatus {
  IDLE = 'IDLE',
  SPINNING = 'SPINNING',
  FINISHED = 'FINISHED'
}
