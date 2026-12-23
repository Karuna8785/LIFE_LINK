import type { BloodGroup, DonorProfile } from '../types';

const GROUPS: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

const NAMES = [
  'Aarav Sharma', 'Ananya Reddy', 'Vikram Patel', 'Priya Nair', 'Rohan Kulkarni',
  'Sneha Verma', 'Karthik Rao', 'Meera Iyer', 'Arjun Deshmukh', 'Divya Krishnan',
  'Siddharth Joshi', 'Kavya Menon', 'Nikhil Gupta', 'Pooja Chatterjee', 'Aditya Bose',
  'Riya Sengupta', 'Varun Malhotra', 'Neha Kapoor', 'Pranav Bansal', 'Ishita Saxena',
  'Rahul Choudhary', 'Tanvi Gokhale', 'Manish Tiwari', 'Shruti Hegde',
];

const CITIES = [
  { name: 'Hyderabad', lat: 17.425, lon: 78.42 },
  { name: 'Secunderabad', lat: 17.445, lon: 78.50 },
  { name: 'Gachibowli', lat: 17.440, lon: 78.35 },
  { name: 'Kukatpally', lat: 17.495, lon: 78.40 },
  { name: 'LB Nagar', lat: 17.348, lon: 78.55 },
];

export const DONORS_SEED: DonorProfile[] = NAMES.map((fullName, idx) => {
  const bloodGroup = GROUPS[idx % GROUPS.length];
  const city = CITIES[idx % CITIES.length];
  const totalDonations = 1 + ((idx * 3) % 19);
  const inCooldown = idx % 5 === 2;
  const daysAgo = inCooldown ? 18 + (idx % 20) : 70 + (idx % 90);
  const lastDonationDate = new Date(Date.now() - daysAgo * 86400000);
  const nextEligibleDate = new Date(lastDonationDate.getTime() + 56 * 86400000);

  const tier =
    totalDonations >= 15
      ? 'SENTINEL'
      : totalDonations >= 10
        ? 'PLATINUM'
        : totalDonations >= 6
          ? 'GOLD'
          : totalDonations >= 3
            ? 'SILVER'
            : 'BRONZE';

  return {
    id: `DNR-${String(idx + 101).padStart(3, '0')}`,
    fullName,
    bloodGroup,
    age: 21 + ((idx * 2) % 34),
    gender: idx % 2 === 0 ? 'M' : 'F',
    phone: `+91-98490-${String(10000 + idx * 137).slice(0, 5)}`,
    email: `${fullName.toLowerCase().replace(/\s+/g, '.')}@lifelink-donor.org`,
    city: city.name,
    latitude: Number((city.lat + ((idx % 5) - 2) * 0.008).toFixed(4)),
    longitude: Number((city.lon + ((idx % 4) - 1.5) * 0.009).toFixed(4)),
    status: inCooldown ? 'COOLDOWN' : idx === 0 ? 'ACTIVE_RESPONDING' : 'ELIGIBLE',
    tier,
    totalDonations,
    lastDonationAt: lastDonationDate.toISOString(),
    nextEligibleAt: inCooldown ? nextEligibleDate.toISOString() : null,
    cmvNegative: idx % 3 === 0,
    hlaTyped: idx % 2 === 0,
    hlaAlleles: idx % 2 === 0 ? ['A*02:01', 'B*44:02', 'DRB1*04:01'] : undefined,
    organDonorRegistered: idx % 3 !== 1,
    vitals: {
      hemoglobinGdl: Number((13.1 + (idx % 6) * 0.45).toFixed(1)),
      systolicBp: 112 + (idx % 5) * 4,
      diastolicBp: 72 + (idx % 4) * 3,
      pulseBpm: 66 + (idx % 6) * 3,
      weightKg: 58 + (idx % 8) * 4,
      temperatureC: 36.6,
    },
    verifiedIdentity: true,
    emergencyOptIn: idx % 4 !== 3,
  };
});
