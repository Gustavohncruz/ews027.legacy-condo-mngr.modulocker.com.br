
export enum ServiceQrCodeTypes {
    condoManagerLogin=0,
    serviceLogin=1,
    emergencialBoxOpen=2,
    emergencialColumnOpen=3,
    sirenTurnOff=4,
}

export enum ServiceQrCodeTypesLabels {
    condoManagerLogin='Login manager',
    serviceLogin='Login serviço',
    emergencialBoxOpen='Abertura emergencial de Box',
    emergencialColumnOpen='Abertura emergencial de coluna',
    sirenTurnOff='Sirene desligada',
}

export enum QrCodeState {
    pending=0,
    success=1,
    errorOnSend=2
}
