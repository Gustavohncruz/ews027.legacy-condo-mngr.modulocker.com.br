export interface MlOwnerMlTipoComplementoInterface {
    idTipoComplemento: number;    
    idOwner: number;
    ordem: number;    
    uuidTipoComplemento?: string;  
}

export interface CreateOwnerMlTipoComplementoInterface {
    dsComplemento: string;    
    idOwner?: number;
    ordem: number;  
    uuidTipoComplemento?: string; 
}

export interface UpdateOwnerMlTipoComplementoInterface {
    dsComplemento?: string;    
    idOwner?: number;
    ordem?: number;   
    uuidTipoComplemento: string;
}