import { Category } from '../../models/medicine.model';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 1, name: 'Antibiotics & Anti-infectives', code: 'ANTIBIOTIC', description: 'Bacterial and fungal infection medications', isActive: true },
  { id: 2, name: 'Analgesics & Pain Relief', code: 'ANALGESIC', description: 'Painkillers, antipyretics, and anti-inflammatory', isActive: true },
  { id: 3, name: 'Antacids, Gastro & PPI', code: 'GASTRO', description: 'Gastric acid suppressants, anti-ulcer, and laxatives', isActive: true },
  { id: 4, name: 'Cardiovascular & Anti-hypertensive', code: 'CARDIAC', description: 'Blood pressure, cholesterol, and heart medications', isActive: true },
  { id: 5, name: 'Antidiabetic Drugs', code: 'DIABETES', description: 'Blood glucose regulators and insulin sensitizers', isActive: true },
  { id: 6, name: 'Respiratory, Cold & Cough', code: 'RESPIRATORY', description: 'Antihistamines, bronchodilators, and cough syrups', isActive: true },
  { id: 7, name: 'Vitamins, Minerals & Nutrients', code: 'VITAMINS', description: 'Nutritional supplements and immunity boosters', isActive: true },
  { id: 8, name: 'Dermatology & Skin Care', code: 'DERMA', description: 'Topical creams, ointments, and antifungal gels', isActive: true },
  { id: 9, name: 'Ophthalmology & ENT', code: 'OPHTHALMIC', description: 'Eye and ear drops, nasal sprays', isActive: true },
  { id: 10, name: 'First Aid & Surgical Supplies', code: 'SURGICAL', description: 'Bandages, antiseptics, syringes, and gloves', isActive: true },
];
