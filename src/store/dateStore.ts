import { create } from "zustand";

/** 步骤定义 */
export const STEPS = {
  COVER: 0,
  INTRO: 1,
  ACCEPT: 2,
  TIME: 3,
  FOOD: 4,
  FOOD_OTHER: 5,
  LOCATION: 6,
  LOCATION_OTHER: 7,
  DETAILS: 8,
} as const;

/** 主流程步骤数（用于进度显示） */
export const MAIN_STEPS_TOTAL = 7;

/** 根据 currentStep 映射到主步骤序号（1-7） */
export function getMainStep(step: number): number {
  switch (step) {
    case STEPS.COVER:
      return 1;
    case STEPS.INTRO:
      return 2;
    case STEPS.ACCEPT:
      return 3;
    case STEPS.TIME:
      return 4;
    case STEPS.FOOD:
    case STEPS.FOOD_OTHER:
      return 5;
    case STEPS.LOCATION:
    case STEPS.LOCATION_OTHER:
      return 6;
    case STEPS.DETAILS:
      return 7;
    default:
      return 1;
  }
}

/** 地图选点信息 */
export interface MapLocation {
  lat: number;
  lng: number;
  address: string;
}

/** 具体日期时间（年月日时） */
export interface CustomDateTime {
  year: string;
  month: string;
  day: string;
  hour: string;
}

interface DateState {
  currentStep: number;
  selectedTime: string | null;
  selectedFood: string | null;
  selectedLocation: string | null;
  customFoodText: string;
  customLocationText: string;
  mapLocation: MapLocation | null;
  customDateTime: CustomDateTime | null;
  foodImage: string | null;
  accepted: boolean;
  setStep: (step: number) => void;
  /** 直接跳转到指定步骤 */
  goToStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setTime: (id: string) => void;
  setFood: (id: string) => void;
  setLocation: (id: string) => void;
  setCustomFoodText: (text: string) => void;
  setCustomLocationText: (text: string) => void;
  setMapLocation: (loc: MapLocation | null) => void;
  setCustomDateTime: (dt: CustomDateTime | null) => void;
  setFoodImage: (img: string | null) => void;
  setAccepted: (v: boolean) => void;
  reset: () => void;
}

export const useDateStore = create<DateState>((set, get) => ({
  currentStep: 0,
  selectedTime: null,
  selectedFood: null,
  selectedLocation: null,
  customFoodText: "",
  customLocationText: "",
  mapLocation: null,
  customDateTime: null,
  foodImage: null,
  accepted: false,
  setStep: (step) => set({ currentStep: step }),
  goToStep: (step) => set({ currentStep: step }),
  nextStep: () => {
    const { currentStep, selectedFood, selectedLocation } = get();
    let next = currentStep + 1;
    // 在美食页选了非"其他"，跳过 FoodOther
    if (currentStep === STEPS.FOOD && selectedFood !== "other") {
      next = STEPS.LOCATION;
    }
    // 在地点页选了非"其他"，跳过 LocationOther
    if (currentStep === STEPS.LOCATION && selectedLocation !== "other") {
      next = STEPS.DETAILS;
    }
    set({ currentStep: next });
  },
  prevStep: () => {
    const { currentStep, selectedFood, selectedLocation } = get();
    let prev = currentStep - 1;
    // 从地点页回退时，若之前选了"其他"则回到 FoodOther，否则回到 Food
    if (currentStep === STEPS.LOCATION && selectedFood !== "other") {
      prev = STEPS.FOOD;
    }
    // 从详情页回退时，若之前选了"其他"则回到 LocationOther，否则回到 Location
    if (currentStep === STEPS.DETAILS && selectedLocation !== "other") {
      prev = STEPS.LOCATION;
    }
    // 从美食页回退时，回到时间选择页
    if (currentStep === STEPS.FOOD) {
      prev = STEPS.TIME;
    }
    // 从 FoodOther 回退时，回到 Food 页
    if (currentStep === STEPS.FOOD_OTHER) {
      prev = STEPS.FOOD;
    }
    set({ currentStep: prev });
  },
  setTime: (id) => set({ selectedTime: id }),
  setFood: (id) => set({ selectedFood: id }),
  setLocation: (id) => set({ selectedLocation: id }),
  setCustomFoodText: (text) => set({ customFoodText: text }),
  setCustomLocationText: (text) => set({ customLocationText: text }),
  setMapLocation: (loc) => set({ mapLocation: loc }),
  setCustomDateTime: (dt) => set({ customDateTime: dt }),
  setFoodImage: (img) => set({ foodImage: img }),
  setAccepted: (v) => set({ accepted: v }),
  reset: () =>
    set({
      currentStep: 0,
      selectedTime: null,
      selectedFood: null,
      selectedLocation: null,
      customFoodText: "",
      customLocationText: "",
      mapLocation: null,
      customDateTime: null,
      foodImage: null,
      accepted: false,
    }),
}));
