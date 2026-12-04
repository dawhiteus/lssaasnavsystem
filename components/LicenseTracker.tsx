import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ChevronsUpDown, Upload, Search, Filter, Plus, MoreHorizontal, MapPin, Calendar, FileText, Building2, DollarSign, Users, TrendingUp, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import { UploadLicenseModal } from './UploadLicenseModal';
import { LicenseDetailModal } from './LicenseDetailModal';
import { AddLicenseModal } from './AddLicenseModal';
import { LicenseActionsDropdown } from './LicenseActionsDropdown';
import { AlternativeSpacesModal } from './AlternativeSpacesModal';
import { PageHeader } from './PageHeader';
import { toast } from './ui/toast';

interface LicenseTrackerProps {
  onAIAssistantOpen?: () => void;
  isAIDrawerOpen?: boolean;
}

import { DAY_MS, toISO, inDays, isISODate, daysFromNow, LICENSE_TYPES, toAgreementType, mockLicenses } from './data/trackerLicenses';
const formatTermEnd = (v: string) => (isISODate(v) ? `${v.slice(5, 7)}/${v.slice(8, 10)}/${v.slice(0, 4)}` : v || '—');


const MARKET_RATE_DETAILS: Record<number, { costPerSeat: number; marketMedian: number; confidence: number; comparables: number; suggestion: string }> = {
  5: { costPerSeat: 550, marketMedian: 356, confidence: 4, comparables: 16, suggestion: "Well above market; review at renewal." },
  6: { costPerSeat: 415, marketMedian: 424, confidence: 4, comparables: 15, suggestion: "Near market rate; monitor ahead of renewal." },
  7: { costPerSeat: 500, marketMedian: 442, confidence: 2, comparables: 8, suggestion: "Above market; consider renegotiation at renewal." },
  8: { costPerSeat: 400, marketMedian: 387, confidence: 5, comparables: 24, suggestion: "Near market rate; monitor ahead of renewal." },
  9: { costPerSeat: 380, marketMedian: 381, confidence: 5, comparables: 21, suggestion: "Near market rate; monitor ahead of renewal." },
  10: { costPerSeat: 440, marketMedian: 457, confidence: 3, comparables: 10, suggestion: "Below market; strong position at renewal." },
  11: { costPerSeat: 260, marketMedian: 253, confidence: 5, comparables: 27, suggestion: "Near market rate; monitor ahead of renewal." },
  12: { costPerSeat: 450, marketMedian: 455, confidence: 5, comparables: 22, suggestion: "Near market rate; monitor ahead of renewal." },
};

function getMarketBadgeStyle(rate: string): React.CSSProperties {
  const v = parseFloat(rate);
  if (v > 5)  return { backgroundColor: '#FEE2E2', color: '#DC2626' };
  if (v < -5) return { backgroundColor: '#DCFCE7', color: '#16A34A' };
  return { backgroundColor: '#F3F4F6', color: '#6B7280' };
}

function MarketTooltip({ detail, pos }: { detail: { costPerSeat: number; marketMedian: number; confidence: number; suggestion: string }; pos: { x: number; y: number } }) {
  const delta = detail.costPerSeat - detail.marketMedian;
  const isAbove = delta > 0;
  const labels = ['', 'Insufficient', 'Low', 'Moderate', 'High', 'Excellent'];
  const tooltipWidth = 276;
  const margin = 10;
  const clampedX = Math.min(
    Math.max(pos.x, tooltipWidth / 2 + margin),
    (typeof window !== 'undefined' ? window.innerWidth : 1200) - tooltipWidth / 2 - margin
  );
  return (
    <div style={{
      position: 'fixed',
      left: clampedX,
      top: pos.y,
      transform: 'translate(-50%, calc(-100% - 10px))',
      width: tooltipWidth,
      backgroundColor: '#fff',
      borderRadius: 12,
      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.08), 0 12px 32px -4px rgba(0,0,0,0.14)',
      border: '1px solid #E5E7EB',
      zIndex: 9999,
      fontFamily: 'Inter, sans-serif',
      pointerEvents: 'none',
      overflow: 'hidden',
      textAlign: 'left',
      whiteSpace: 'normal',
      wordWrap: 'break-word',
    }}>
      {/* Confidence header */}
      <div style={{ padding: '11px 14px', backgroundColor: '#F8FAFC', borderBottom: '1px solid #F0F2F5' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ display: 'flex', gap: 1 }}>
            {[1,2,3,4,5].map(i => (
              <span key={i} style={{ fontSize: 15, color: i <= detail.confidence ? '#F59E0B' : '#D1D5DB', lineHeight: 1 }}>★</span>
            ))}
          </div>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>{labels[detail.confidence]} confidence</span>
        </div>
      </div>

      {/* Cost rows */}
      <div style={{ padding: '12px 14px 10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
          <span style={{ fontSize: 12, color: '#6B7280' }}>Your rate</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>${detail.costPerSeat.toFixed(2)}/seat</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#6B7280' }}>Market median</span>
          <span style={{ fontSize: 13, fontWeight: 500, color: '#6B7280' }}>${detail.marketMedian.toFixed(2)}/seat</span>
        </div>

        {/* Delta bar */}
        <div style={{
          marginTop: 10,
          padding: '7px 11px',
          borderRadius: 8,
          backgroundColor: isAbove ? '#FEF2F2' : '#F0FDF4',
        }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: isAbove ? '#DC2626' : '#16A34A' }}>
            {isAbove ? `+$${delta.toFixed(2)}/seat more` : `-$${Math.abs(delta).toFixed(2)}/seat less`}
          </span>
        </div>
      </div>

      {/* Suggestion */}
      <div style={{ padding: '9px 14px 13px', borderTop: '1px solid #F0F2F5' }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Suggestion</div>
        <div style={{ fontSize: 12, color: '#374151', lineHeight: 1.55 }}>{detail.suggestion}</div>
      </div>
    </div>
  );
}

export function LicenseTracker({
  onAIAssistantOpen = () => {},
  isAIDrawerOpen = false
}: LicenseTrackerProps) {
  const navigate = useNavigate();
  const [licenses, setLicenses] = useState(mockLicenses);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [operatorFilter, setOperatorFilter] = useState('all');
  const [termFilter, setTermFilter] = useState('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAddLicenseModal, setShowAddLicenseModal] = useState(false);
  const [selectedLicense, setSelectedLicense] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [generatedCollections, setGeneratedCollections] = useState<Set<number>>(new Set());
  const [isAlternativeSpacesModalOpen, setIsAlternativeSpacesModalOpen] = useState(false);
  const [currentLicenseForCollection, setCurrentLicenseForCollection] = useState<any>(null);
  const [tooltipState, setTooltipState] = useState<{ id: number; x: number; y: number } | null>(null);

  // The status shown in the table (production values). Filters use exactly this value.
  const getStatusLabel = (license: any): string => {
    if (license.status === 'Archived') return 'Archived';
    const d = license.daysUntilExpiration;
    if (license.status === 'Expired' || (typeof d === 'number' && d < 0)) return 'Expired';
    if (typeof d === 'number' && d <= 90) return 'Expiring Soon';
    return 'Active';
  };

  const STATUS_OPTIONS = ['Active', 'Expired', 'Archived', 'Expiring Soon'];
  const TERM_END_OPTIONS = [
    { value: 'month', label: 'Current month' },
    { value: '30', label: 'Last 30 days' },
    { value: '90', label: 'Last 90 days' },
    { value: '365', label: 'Last year' },
  ];
  const operatorOptions = Array.from(new Set(licenses.map((l) => l.operator).filter(Boolean))).sort((a, b) => a.localeCompare(b));

  const matchesTermEnd = (license: any) => {
    if (termFilter === 'all') return true;
    if (!isISODate(license.endDate)) return false;
    const end = new Date(license.endDate + 'T00:00:00');
    const now = new Date();
    if (termFilter === 'month') return end.getFullYear() === now.getFullYear() && end.getMonth() === now.getMonth();
    const days = daysFromNow(license.endDate);
    return days <= 0 && days >= -Number(termFilter);
  };

  const filteredLicenses = licenses.filter(license => {
    const q = searchTerm.toLowerCase();
    const matchesSearch = !q || (license.address || '').toLowerCase().includes(q) ||
                         license.city.toLowerCase().includes(q) ||
                         license.operator.toLowerCase().includes(q);
    return matchesSearch
      && (statusFilter === 'all' || getStatusLabel(license) === statusFilter)
      && (typeFilter === 'all' || license.type === typeFilter)
      && matchesTermEnd(license)
      && (operatorFilter === 'all' || license.operator === operatorFilter);
  });

  const getStatusBadge = (license: any) => {
    const label = getStatusLabel(license);
    const color: Record<string, string> = { 'Active': '#28A745', 'Expiring Soon': '#FFA500', 'Expired': '#DC3545', 'Archived': '#6B7280' };
    return (
      <Badge
        className="text-white rounded-full px-3 py-1 border-0"
        style={{ backgroundColor: color[label] ?? '#6B7280', fontSize: '12px', fontWeight: 500, fontFamily: 'Inter, sans-serif' }}
      >
        {label}
      </Badge>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getMarketRateColor = (rateComparison: string) => {
    // Extract numeric value from percentage string
    const numericValue = parseFloat(rateComparison.replace('%', ''));
    
    if (numericValue === 0) {
      return '#000000'; // Black for 0%
    } else if (numericValue >= 1) {
      return '#DC3545'; // Red for positive percentages (1% or higher)
    } else if (numericValue <= -1) {
      return '#28A745'; // Green for negative percentages (-1% or lower)
    } else {
      return '#000000'; // Black for values between -1% and 1% (exclusive)
    }
  };

  // License action handlers
  const handleViewLicense = (license: any) => {
    console.log('Opening license detail modal for:', license.name);
    setSelectedLicense(license);
    setIsDetailModalOpen(true);
  };

  const handleCloseDetailModal = () => {
    setSelectedLicense(null);
    setIsDetailModalOpen(false);
  };

  // The details form uses its own field names (agreementType, monthlyCost,
  // termStart…); map them back onto the tracker record being edited. The
  // record is identified by the license that was opened — the form carries no
  // record id, which is why saving used to change nothing.
  const handleSaveLicense = (form: any) => {
    if (!selectedLicense) return;
    const cost = Number(String(form.monthlyCost ?? '').replace(/,/g, ''));
    const seats = Number(String(form.seats ?? '').replace(/,/g, ''));
    setLicenses(prev => prev.map(l => {
      if (l.id !== selectedLicense.id) return l;
      const endDate = isISODate(form.termEnd) ? form.termEnd : l.endDate;
      return {
        ...l,
        licenseId: form.licenseId || l.licenseId,
        operator: form.operator || l.operator,
        type: toAgreementType(form.agreementType),
        status: form.status || l.status,
        size: form.size || l.size,
        seats: Number.isFinite(seats) && String(form.seats ?? '').trim() !== '' ? seats : l.seats,
        cost: Number.isFinite(cost) && String(form.monthlyCost ?? '').trim() !== '' ? cost : l.cost,
        address: [form.address1, form.address2].filter(Boolean).join(', ') || l.address,
        startDate: isISODate(form.termStart) ? form.termStart : l.startDate,
        endDate,
        daysUntilExpiration: isISODate(endDate) ? daysFromNow(endDate) : l.daysUntilExpiration,
        notificationPeriod: form.notificationPeriod || l.notificationPeriod,
        customer: form.owner || l.customer,
      };
    }));
    handleCloseDetailModal();
  };

  const handleAddLicense = (newLicense: any) => {
    const nextId = Math.max(0, ...licenses.map(l => l.id)) + 1;
    const daysUntilExpiration = newLicense.termEnd
      ? Math.round((new Date(newLicense.termEnd).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      : 365;
    const monthlyCost = Number(String(newLicense.monthlyCost).replace(/,/g, '')) || 0;

    setLicenses(prev => [
      {
        id: nextId,
        city: newLicense.city || '—',
        type: toAgreementType(newLicense.agreementType),
        address: [newLicense.address1, newLicense.address2].filter(Boolean).join(', ') || '—',
        size: newLicense.size || '—',
        cost: monthlyCost,
        seats: Number(newLicense.seats) || 0,
        marketRateComparison: '0%',
        startDate: newLicense.termStart || '',
        endDate: newLicense.termEnd || '',
        operator: newLicense.operator || '—',
        status: newLicense.status || 'Active',
        paymentInfo: newLicense.paidBy || '—',
        daysUntilExpiration,
        hasContract: false,
        isActive: (newLicense.status || 'Active') === 'Active',
        isRenewable: newLicense.renewalMechanism === 'Auto-Renewal',
        name: newLicense.licenseId || `License ${nextId}`,
        property: newLicense.operator || '',
        location: [newLicense.city, newLicense.state].filter(Boolean).join(', '),
        licenseId: newLicense.licenseId,
        renewalMechanism: newLicense.renewalMechanism,
        contractType: newLicense.contractType,
        notificationPeriod: newLicense.notificationPeriod,
      },
      ...licenses,
    ]);
    toast.success(`License "${newLicense.licenseId || 'New license'}" added.`);
  };

  const handleEditLicense = (license: any) => {
    // In a real app, this would open an edit modal or navigate to edit page
    console.log('Editing license:', license.id);
    // For demo purposes, open the detail modal in edit mode
    handleViewLicense(license);
  };

  const handleUploadContract = (license: any) => {
    // In a real app, this would open a file upload modal
    console.log('Uploading contract for license:', license.id);
    // For demo purposes, simulate adding a contract
    setLicenses(prev => prev.map(l => 
      l.id === license.id 
        ? { ...l, hasContract: true }
        : l
    ));
  };

  const handleDownloadAgreement = (license: any) => {
    // In a real app, this would trigger a file download
    console.log('Downloading agreement for license:', license.id);
    // For demo purposes, just log the action
  };

  const handleRenewLicense = (license: any) => {
    // In a real app, this would start the renewal workflow
    console.log('Renewing license:', license.id);
    // For demo purposes, just log the action
  };

  const handleTerminateLicense = (license: any) => {
    // In a real app, this would show a confirmation modal then terminate
    const confirmTerminate = window.confirm(`Are you sure you want to terminate the license for ${license.address}?`);
    if (confirmTerminate) {
      setLicenses(prev => prev.map(l => 
        l.id === license.id 
          ? { ...l, status: 'Archived', isActive: false }
          : l
      ));
    }
  };

  const handleFlagForReview = (license: any) => {
    // In a real app, this would add a flag/tag to the license
    console.log('Flagging license for review:', license.id);
    // For demo purposes, just log the action
  };

  const handleGenerateCollection = (license: any) => {
    console.log('Generating collection for license:', license.id);
    // Mark this license as having a generated collection
    setGeneratedCollections(prev => new Set(prev).add(license.id));
    setCurrentLicenseForCollection(license);
    setIsAlternativeSpacesModalOpen(true);
  };

  const handleViewCollection = (license: any) => {
    console.log('Viewing collection for license:', license.id);
    setCurrentLicenseForCollection(license);
    setIsAlternativeSpacesModalOpen(true);
  };

  const handleViewFullCollection = () => {
    // In a real app, this would open the full collection in a new tab
    console.log('Opening full collection in new tab');
    window.open('#/collections', '_blank');
    setIsAlternativeSpacesModalOpen(false);
  };

  // Mock alternative spaces data based on license location
  const getAlternativeSpaces = (license: any) => {
    const getStateAbbreviation = (city: string) => {
      const cityStateMap: { [key: string]: string } = {
        'New York': 'NY',
        'San Francisco': 'CA',
        'Seattle': 'WA',
        'Austin': 'TX',
        'Chicago': 'IL',
        'Atlanta': 'GA',
        'Bellevue': 'WA',
        'Dallas': 'TX',
        'London': 'UK'
      };
      return cityStateMap[city] || 'CA';
    };

    const baseSpaces = [
      {
        id: '1',
        name: 'WeWork - Colony Square',
        image: 'https://images.unsplash.com/photo-1718220216044-006f43e3a9b1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBvZmZpY2UlMjB3b3Jrc3BhY2V8ZW58MXx8fHwxNzU2NzUxMTY2fDA&ixlib=rb-4.1.0&q=80&w=1080',
        price: 29048,
        priceUnit: 'month',
        rating: 5.0,
        location: `${license.city}, ${getStateAbbreviation(license.city)}`,
        address: `1175 Peachtree St NE, ${license.city}, ${getStateAbbreviation(license.city)} 30361`,
        type: 'Office Suite',
        capacity: '5 Offices – 66 Desks',
        bookingMode: 'Available Now – Online',
        amenities: ['WiFi', 'Furnished', 'Hosted Reception', 'Kitchen', 'More'],
        isAvailable: true
      },
      {
        id: '2',
        name: 'WeWork - Coda',
        image: 'https://images.unsplash.com/photo-1653463173471-a8230f38b3f1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHhjb3dvcmtpbmclMjBzcGFjZSUyMGludGVyaW9yfGVufDF8fHx8MTc1Njc0NTk4MHww&ixlib=rb-4.1.0&q=80&w=1080',
        price: 68575,
        priceUnit: 'month',
        rating: 4.7,
        location: `${license.city}, ${getStateAbbreviation(license.city)}`,
        address: `756 West Peachtree Street Northwest, ${license.city}, ${getStateAbbreviation(license.city)} 30308`,
        type: 'Team Office',
        capacity: '87 Desks – 57 Desks, Diff Floors',
        bookingMode: 'Available Now – Online',
        amenities: ['WiFi', 'Furnished', 'Hosted Reception', 'Kitchen', 'More'],
        isAvailable: true
      },
      {
        id: '3',
        name: 'Industrious - Peachtree',
        image: 'https://images.unsplash.com/photo-1596749853719-e6aa1dc2eabe?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcml2YXRlJTIwb2ZmaWNlJTIwc3BhY2V8ZW58MXx8fHwxNzU2ODEyMDEzfDA&ixlib=rb-4.1.0&q=80&w=1080',
        price: 19108,
        priceUnit: 'month',
        rating: 4.6,
        location: `${license.city}, ${getStateAbbreviation(license.city)}`,
        address: `7000 Central Pkwy, Suite 1600, ${license.city}, ${getStateAbbreviation(license.city)} 30328`,
        type: 'Team Office',
        capacity: '1 Suite | A',
        bookingMode: 'Available Now – Online',
        amenities: ['WiFi', 'Furnished', 'Hosted Reception', 'Kitchen', 'More'],
        isAvailable: true
      },
      {
        id: '4',
        name: 'Industrious - Downtown',
        image: 'https://images.unsplash.com/photo-1557804500-7a58fbcd4d1a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25mZXJlbmNlJTIwcm9vbSUyMG1lZXRpbmd8ZW58MXx8fHwxNzU2NzgzNTgzfDA&ixlib=rb-4.1.0&q=80&w=1080',
        price: 8632,
        priceUnit: 'month',
        rating: 4.8,
        location: `${license.city}, ${getStateAbbreviation(license.city)}`,
        address: `191 Marietta Street, Northwest, ${license.city}, ${getStateAbbreviation(license.city)} 30303`,
        type: 'Team Office',
        capacity: '1 Suite | C',
        bookingMode: 'Available Now – Online',
        amenities: ['WiFi', 'Furnished', 'Hosted Reception', 'More'],
        isAvailable: true
      },
      {
        id: '5',
        name: 'WeWork - Colony Point',
        image: 'https://images.unsplash.com/photo-1742440711276-679934f5b988?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjcmVhdGl2ZSUyMHdvcmtzcGFjZSUyMGRlc2lnbnxlbnwxfHx8fDE3NTY3MDk0MDN8MA&ixlib=rb-4.1.0&q=80&w=1080',
        price: 55647,
        priceUnit: 'month',
        rating: 4.5,
        location: `${license.city}, ${getStateAbbreviation(license.city)}`,
        address: `87 Desk Suite, 197 Desk Suite, ${license.city}, ${getStateAbbreviation(license.city)}`,
        type: 'Team Office',
        capacity: '117 Desks',
        bookingMode: 'Offline with DASH',
        amenities: ['WiFi', 'Furnished', 'Hosted Reception', 'More'],
        isAvailable: false
      },
      {
        id: '6',
        name: 'Executive Meeting Hub',
        image: 'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMG1lZXRpbmclMjByb29tfGVufDF8fHx8MTc1NjgzMjUyMnww&ixlib=rb-4.1.0&q=80&w=1080',
        price: 4375,
        priceUnit: 'month',
        rating: 4.2,
        location: `${license.city}, ${getStateAbbreviation(license.city)}`,
        address: `Premium Business District, ${license.city}, ${getStateAbbreviation(license.city)}`,
        type: 'Coworking',
        capacity: '30 Desks',
        bookingMode: 'Available Now – Online',
        amenities: ['WiFi', 'Furnished', 'Hosted Reception', 'Kitchen'],
        isAvailable: true
      }
    ];

    return baseSpaces;
  };

  // Summary cards are computed from the licenses in the table.
  const currentLicenses = licenses.filter((l) => ['Active', 'Expiring Soon'].includes(getStatusLabel(l)));
  const totalLicenses = licenses.length;
  const totalMonthlyCost = currentLicenses.reduce((sum, l) => sum + (l.cost || 0), 0);
  const totalSeats = currentLicenses.reduce((sum, l) => sum + (l.seats || 0), 0);
  const costPerSeat = totalSeats ? totalMonthlyCost / totalSeats : 0;
  const TYPE_COLORS: Record<string, string> = {
    'Dedicated (External License)': '#80C7FF',
    'Dedicated (LiquidSpace)': '#005B94',
    'Traditional Lease': '#B3D9FF',
    'Virtual Office': '#4FA3D9',
    'Managed Space': '#0F2A3D',
    'On-Demand': '#CBD5E1',
  };
  const licenseTypeData = LICENSE_TYPES
    .map((name) => ({ name, value: licenses.filter((l) => l.type === name).length, color: TYPE_COLORS[name] }))
    .map((d) => ({ ...d, percentage: totalLicenses ? (d.value / totalLicenses) * 100 : 0 }));

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const RADIAN = Math.PI / 180;
    // Position labels closer to center to prevent bleeding
    const radius = innerRadius + (outerRadius - innerRadius) * 0.6;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontSize: '12px', fontWeight: 600, fontFamily: 'Inter, sans-serif' }}
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  const ProgressBar = ({ value, max, color, label }: { value: number; max: number; color: string; label: string }) => (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span style={{ fontSize: '14px', fontWeight: 400, color: '#6b7280', fontFamily: 'Inter, sans-serif' }}>
          {label}
        </span>
        <span style={{ fontSize: '14px', fontWeight: 600, color: '#374151', fontFamily: 'Inter, sans-serif' }}>
          {value}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className="h-2 rounded-full transition-all duration-500 ease-out"
          style={{ 
            width: `${(value / max) * 100}%`, 
            backgroundColor: color 
          }}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-muted/30">
      <PageHeader
        variant="light"
        breadcrumb={["License Administrator"]}
        maxWidth={1280}
        icon={<FileText className="h-6 w-6" />}
        title="License Tracker"
        subtitle="View and manage all of your workspace licenses and view on on-demand booking in one place."
        onAIAssistantOpen={onAIAssistantOpen}
        isAIDrawerOpen={isAIDrawerOpen}
      >
        <button type="button" onClick={() => setShowUploadModal(true)} style={{ height: 36, padding: '0 14px', borderRadius: 12, border: '1px solid #d1d5db', backgroundColor: '#fff', color: '#374151', fontSize: 13, fontWeight: 500, fontFamily: 'Inter, sans-serif', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }} className="hover:bg-gray-50">Upload Licenses</button>
        <button type="button" onClick={() => setShowAddLicenseModal(true)} style={{ height: 36, padding: '0 16px', borderRadius: 12, border: '1px solid #005b94', backgroundColor: '#005b94', color: '#fff', fontSize: 13, fontWeight: 600, fontFamily: 'Inter, sans-serif', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }} className="hover:opacity-90">Add License</button>
      </PageHeader>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 py-6 space-y-6">
        {/* Enhanced Summary Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Enhanced Total Licenses Card */}
          <Card className="bg-white rounded-xl shadow-sm border-0 p-6">
            <CardContent className="p-0 flex flex-col justify-between min-h-[280px]">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: '#E3F2FD' }}
                  >
                    <Building2 className="h-5 w-5" style={{ color: '#005B94' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 600, color: '#374151', fontFamily: 'Inter, sans-serif' }}>
                      Total Licenses
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: 400, color: '#6b7280', fontFamily: 'Inter, sans-serif' }}>
                      Across all locations
                    </div>
                  </div>
                </div>
                
                <div 
                  className="mb-4" 
                  style={{ fontSize: '36px', fontWeight: 700, lineHeight: 1.2, color: '#374151', fontFamily: 'Inter, sans-serif' }}
                >
                  {totalLicenses}
                </div>
              </div>
              
              <div className="space-y-3">
                {licenseTypeData.map((t) => (
                  <ProgressBar key={t.name} value={t.value} max={totalLicenses} color={t.color} label={t.name} />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Enhanced Total Monthly Cost Card */}
          <Card className="bg-white rounded-xl shadow-sm border-0 p-6">
            <CardContent className="p-0 flex flex-col justify-between min-h-[280px]">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: '#E8F5E8' }}
                  >
                    <DollarSign className="h-5 w-5" style={{ color: '#28A745' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 600, color: '#374151', fontFamily: 'Inter, sans-serif' }}>
                      Total Monthly Cost
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: 400, color: '#6b7280', fontFamily: 'Inter, sans-serif' }}>
                      Active and expiring licenses
                    </div>
                  </div>
                </div>
                
                <div 
                  className="mb-4" 
                  style={{ fontSize: '36px', fontWeight: 700, lineHeight: 1.2, color: '#374151', fontFamily: 'Inter, sans-serif' }}
                >
                  {formatCurrency(totalMonthlyCost)}
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#F8F9FA' }}>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" style={{ color: '#6b7280' }} />
                    <span style={{ fontSize: '14px', fontWeight: 400, color: '#6b7280', fontFamily: 'Inter, sans-serif' }}>
                      Total Seats
                    </span>
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: '#374151', fontFamily: 'Inter, sans-serif' }}>
                    {totalSeats.toLocaleString()}
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#F8F9FA' }}>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" style={{ color: '#28A745' }} />
                    <span style={{ fontSize: '14px', fontWeight: 400, color: '#6b7280', fontFamily: 'Inter, sans-serif' }}>
                      Cost per Seat
                    </span>
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: '#28A745', fontFamily: 'Inter, sans-serif' }}>
                    {formatCurrency(costPerSeat)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Enhanced Pie Chart Card */}
          <Card className="bg-white rounded-xl shadow-sm border-0 p-6">
            <CardContent className="p-0 flex flex-col justify-between min-h-[280px]">
              <div className="flex items-center gap-3 mb-4">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: '#FFF3E0' }}
                >
                  <FileText className="h-5 w-5" style={{ color: '#FFA500' }} />
                </div>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 600, color: '#374151', fontFamily: 'Inter, sans-serif' }}>
                    License Distribution
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: 400, color: '#6b7280', fontFamily: 'Inter, sans-serif' }}>
                    By agreement type
                  </div>
                </div>
              </div>
              
              <div style={{ height: 148 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                    <Pie
                      data={licenseTypeData.filter((d) => d.value > 0)}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={renderCustomLabel}
                      outerRadius={60}
                      innerRadius={25}
                      fill="#8884d8"
                      dataKey="value"
                      strokeWidth={2}
                      stroke="#ffffff"
                    >
                      {licenseTypeData.filter((d) => d.value > 0).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legend */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 12 }}>
                {licenseTypeData.map((entry, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 9999, backgroundColor: entry.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 12, color: '#6b7280', fontFamily: 'Inter, sans-serif', flex: 1 }}>{entry.name}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#374151', fontFamily: 'Inter, sans-serif' }}>{entry.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Licenses Table Card */}
        <Card className="bg-white rounded-xl shadow-sm border-0">
          {/* Filter Section */}
          <div className="p-6 border-b" style={{ borderColor: '#e5e7eb' }}>
            <div className="flex flex-wrap gap-3 items-center">
              <div style={{ position: 'relative' }}>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  style={{ appearance: 'none', WebkitAppearance: 'none', fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#0F2A3D', background: '#fff', border: '1.5px solid #0F2A3D', borderRadius: 4, padding: '8px 34px 8px 9px', cursor: 'pointer', outline: 'none' }}
                >
                  <option value="all">All Statuses</option>
                  {STATUS_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
                <ChevronsUpDown size={13} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#0F2A3D' }} />
              </div>
              <div style={{ position: 'relative' }}>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  style={{ appearance: 'none', WebkitAppearance: 'none', fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#0F2A3D', background: '#fff', border: '1.5px solid #0F2A3D', borderRadius: 4, padding: '8px 34px 8px 9px', cursor: 'pointer', outline: 'none' }}
                >
                  <option value="all">All Types</option>
                  {LICENSE_TYPES.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
                <ChevronsUpDown size={13} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#0F2A3D' }} />
              </div>
              <div style={{ position: 'relative' }}>
                <select
                  value={termFilter}
                  onChange={(e) => setTermFilter(e.target.value)}
                  style={{ appearance: 'none', WebkitAppearance: 'none', fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#0F2A3D', background: '#fff', border: '1.5px solid #0F2A3D', borderRadius: 4, padding: '8px 34px 8px 9px', cursor: 'pointer', outline: 'none' }}
                >
                  <option value="all">All Term Ends</option>
                  {TERM_END_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronsUpDown size={13} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#0F2A3D' }} />
              </div>
              <div style={{ position: 'relative' }}>
                <select
                  value={operatorFilter}
                  onChange={(e) => setOperatorFilter(e.target.value)}
                  style={{ appearance: 'none', WebkitAppearance: 'none', fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#0F2A3D', background: '#fff', border: '1.5px solid #0F2A3D', borderRadius: 4, padding: '8px 34px 8px 9px', cursor: 'pointer', outline: 'none' }}
                >
                  <option value="all">All Operators</option>
                  {operatorOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
                <ChevronsUpDown size={13} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#0F2A3D' }} />
              </div>
            </div>
          </div>

          {/* Table Section */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b" style={{ borderColor: '#e5e7eb', backgroundColor: '#f8f9fa' }}>
                  <TableHead className="py-4 px-6" style={{ fontSize: '14px', fontWeight: 600, color: '#374151', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Status
                  </TableHead>
                  <TableHead className="py-4 px-6" style={{ fontSize: '14px', fontWeight: 600, color: '#374151', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Location
                  </TableHead>
                  <TableHead className="py-4 px-6" style={{ fontSize: '14px', fontWeight: 600, color: '#374151', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Type
                  </TableHead>
                  <TableHead className="py-4 px-6" style={{ fontSize: '14px', fontWeight: 600, color: '#374151', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Cost/Month
                  </TableHead>
                  <TableHead className="py-4 px-6 text-center" style={{ fontSize: '14px', fontWeight: 600, color: '#374151', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Rate vs Mkt
                  </TableHead>
                  <TableHead className="py-4 px-6" style={{ fontSize: '14px', fontWeight: 600, color: '#374151', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Term End
                  </TableHead>
                  <TableHead className="py-4 px-6" style={{ fontSize: '14px', fontWeight: 600, color: '#374151', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Operator
                  </TableHead>
                  <TableHead className="py-4 px-6" style={{ fontSize: '14px', fontWeight: 600, color: '#374151', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLicenses.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="py-12 text-center" style={{ color: '#9CA3AF', fontSize: 14, fontFamily: 'Inter, sans-serif' }}>
                      No licenses match your filters.
                    </TableCell>
                  </TableRow>
                )}
                {filteredLicenses.map((license) => (
                  <TableRow 
                    key={license.id} 
                    className="border-b hover:bg-gray-50 transition-colors cursor-pointer" 
                    style={{ borderColor: '#e5e7eb' }}
                    onClick={() => handleViewLicense(license)}
                  >
                    <TableCell className="py-4 px-6">
                      {getStatusBadge(license)}
                    </TableCell>
                    <TableCell className="py-4 px-6" style={{ fontSize: '14px', fontWeight: 500, color: '#374151', fontFamily: 'Inter, sans-serif' }}>
                      {license.location || license.city}
                    </TableCell>
                    <TableCell className="py-4 px-6" style={{ fontSize: '14px', color: '#374151', fontFamily: 'Inter, sans-serif' }}>
                      {license.type}
                    </TableCell>
                    <TableCell className="py-4 px-6" style={{ fontSize: '14px', fontWeight: 600, color: '#374151', fontFamily: 'Inter, sans-serif' }}>
                      {formatCurrency(license.cost)}
                    </TableCell>
                    <TableCell className="py-4 px-6 text-center">
                      <div
                        style={{ display: 'inline-block' }}
                        onMouseEnter={(e) => {
                          const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                          setTooltipState({ id: license.id, x: rect.left + rect.width / 2, y: rect.top });
                        }}
                        onMouseLeave={() => setTooltipState(null)}
                      >
                        <span style={{
                          display: 'inline-flex', alignItems: 'center',
                          padding: '3px 10px', borderRadius: 9999,
                          fontSize: 13, fontWeight: 600, fontFamily: 'Inter, sans-serif',
                          cursor: 'default', whiteSpace: 'nowrap',
                          ...getMarketBadgeStyle(license.marketRateComparison),
                        }}>
                          {license.marketRateComparison}
                        </span>
                        {tooltipState?.id === license.id && MARKET_RATE_DETAILS[license.id] && (
                          <MarketTooltip detail={MARKET_RATE_DETAILS[license.id]} pos={{ x: tooltipState.x, y: tooltipState.y }} />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="py-4 px-6" style={{ fontSize: '14px', color: '#374151', fontFamily: 'Inter, sans-serif' }}>
                      {formatTermEnd(license.endDate)}
                    </TableCell>
                    <TableCell className="py-4 px-6" style={{ fontSize: '14px', color: '#374151', fontFamily: 'Inter, sans-serif' }}>
                      {license.operator}
                    </TableCell>
                    <TableCell className="py-4 px-6">
                      <LicenseActionsDropdown
                        license={license}
                        onViewDetails={() => handleViewLicense(license)}
                        onViewPayments={() => navigate('/license/payments')}
                        onViewTasks={() => navigate('/license/tasks')}
                        onEdit={() => handleEditLicense(license)}
                        onCreateCollection={() => handleGenerateCollection(license)}
                        onViewCollection={generatedCollections.has(license.id) ? () => handleViewCollection(license) : undefined}
                        onCreateRequirement={() => navigate(`/transactions/list?fromLicense=${encodeURIComponent(license.licenseId)}`)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>

      {/* Modals */}
      <UploadLicenseModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onSave={(fileName) => toast.success(`Importing licenses from ${fileName}…`)}
      />

      <AddLicenseModal
        isOpen={showAddLicenseModal}
        onClose={() => setShowAddLicenseModal(false)}
        onSave={handleAddLicense}
      />

      <LicenseDetailModal
        key={selectedLicense?.id ?? 'none'}
        isOpen={isDetailModalOpen}
        licenseData={selectedLicense && {
          licenseId: selectedLicense.licenseId,
          operator: selectedLicense.operator,
          address1: selectedLicense.address,
          address2: '',
          city: String(selectedLicense.location || selectedLicense.city).split(',')[0].trim(),
          state: String(selectedLicense.location || '').split(',')[1]?.trim() || '',
          zip: '',
          agreementType: toAgreementType(selectedLicense.type),
          status: selectedLicense.status,
          size: selectedLicense.size,
          seats: String(selectedLicense.seats),
          monthlyCost: Number(selectedLicense.cost).toLocaleString('en-US'),
          annualizedCost: (Number(selectedLicense.cost) * 12).toLocaleString('en-US'),
          renewalMechanism: isISODate(selectedLicense.endDate) ? 'Renewal by Mutual Agreement' : 'Auto-Renewal',
          termStart: selectedLicense.startDate,
          termEnd: isISODate(selectedLicense.endDate) ? selectedLicense.endDate : '',
          notificationPeriod: selectedLicense.notificationPeriod,
          owner: selectedLicense.customer,
        }}
        onClose={handleCloseDetailModal}
        onSave={handleSaveLicense}
      />

      {/* Alternative Spaces Modal */}
      <AlternativeSpacesModal
        isOpen={isAlternativeSpacesModalOpen}
        onClose={() => setIsAlternativeSpacesModalOpen(false)}
        licenseName={currentLicenseForCollection?.name || ''}
        spaces={currentLicenseForCollection ? getAlternativeSpaces(currentLicenseForCollection) : []}
        onViewFullCollection={handleViewFullCollection}
      />
    </div>
  );
}