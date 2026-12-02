export interface DeviceModuleBoxInterface {
    id: string;
    slot: number;
    box_tag: number;
    size: string;
    enrolled: boolean;
    is_exclusive_for_handicap: boolean;
    is_handicap: boolean;
    is_thermal: boolean;
    locked: boolean;
    serial_number: number;
    use_tamper_monitor: boolean;
}

export interface DeviceModuleBridgeInterface {
    id: string;
    bridge_slot: number;
    description: string;
    bridge_id: string;
    enrolled: boolean;
    locked: boolean;
    unique_id: number;
    drivers: DeviceModuleBoxInterface[];
}

export interface DeviceModulesSetInterface {
    hmi_slot: number;
    bridge_slots_enable: number;
    bridges: DeviceModuleBridgeInterface[];
    setting: Record<string, any>;
}

export interface DeviceBoxesAttributesInterface {
    tag: number;
    isHandi?: boolean;
    exclusiveForHandi?: boolean;
    isThermal?: boolean;
    isTamper?: boolean;
}

export interface DeviceBoxesUpdateInterface {
    boxes: DeviceBoxesAttributesInterface[];
}