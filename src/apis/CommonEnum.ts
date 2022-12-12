export enum YesOrNo {
  No,
  Yes,
}

export enum OrderType {
  None = 0,
  Delivery = 1,
  Collection = 2,
}

export enum MerchantType {
  Default,
  Show,
}

export enum OrderState {
  orderClose = -1,
  UserSubmit,
  MerchantPushed,
  MerchantReceived,
  MerchantRefused,
}

export enum ShowOrderState {
  Closed = -1,
  Submitted = 0,
  Waiting,
  Received,
  Refund,
  Completed,
}

export enum DayOfWeek {
  Sunday,
  Monday,
  TuesDay,
  Wednesday,
  Thursday,
  Friday,
  Saturday,
}

export enum OpenState {
  Opening = 1,
  Resting,
  DurationResting,
}

export enum MerchantSupportedMode {
  All = 'all',
  Delivery = 'delivery',
  Collection = 'collection',
}

export enum PromotionType {
  Gift = 1,
  Minus,
  Discount,
  Postage,
  PostcodePrefix,
}

export enum PaymentMethod {
  Online = 1,
  Cash = 2,
  All = 3,
}

export enum PaymentStatus {
  unpaid,
  paid,
}
