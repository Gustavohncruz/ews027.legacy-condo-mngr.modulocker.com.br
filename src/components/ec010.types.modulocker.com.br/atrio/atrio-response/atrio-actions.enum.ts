export enum AtrioActionsType {
    // System Actions
    WriteDeviceSettings = 0x10,
    ReadDeviceSettings = 0x11,
    ExecSql = 0x12,
    DeviceStatus = 0x13,
    AppReset = 0x14,
    AndroidReset = 0x15,
    NetworkStats = 0x16,
    ScheduledReset = 0x17,
    UploadDatabase = 0x18,
    UpdateAPK = 0x19,
    GetPagesTimeoutSettings = 0x20,
    SetPagesTimeoutSettings = 0x21,
    DownloadDatabase = 0x22,
    LockBoxes = 0x23,
    UnlockBoxes = 0x24,    
    PurgeTransaction = 0x25,
    RestoreTamperedRent = 0x26,
    // Mesmo valor de RestoreTamperedRent, que o device nao conhece: o 0x26 do
    // device e' o Shell. Fica depois para o nome reverso de 0x26 ser 'Shell'.
    Shell = 0x26,
    ArgusControl = 0x27,
    ArgusInput = 0x28,
    ReadNetworkAdaptersLog = 0x29,
    OpenAndroidSettings = 0x2A,
    // Self Storage Actions
    OperationalSettings = 0x50,
    PaymentStatus = 0x51,
    UpdateRent = 0x52,
    UpdateBox = 0x53,
    NormalizeTamperedRent = 0x54,
    // Condo Actions

    // eCommerce Actions

    // Error codes
    InvalidAction = 0xFFFF
}