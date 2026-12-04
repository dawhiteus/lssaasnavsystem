import React, { useState } from 'react';
import { PageHeader } from './PageHeader';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { StatusBadge } from './wm/ds';
import { CreditCard, Download, MoreHorizontal, DollarSign, AlertTriangle, CheckCircle } from 'lucide-react';
import svgPaths from '../imports/svg-crj3s6oq46';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { PaymentActionsDropdown } from './PaymentActionsDropdown';
import { PaymentDetailsModal } from './PaymentDetailsModal';
import { AssignOwnerModal } from './AssignOwnerModal';
import { LicenseDetailModal } from './LicenseDetailModal';

interface VenuePayment {
  id: number;
  city: string;
  type: string;
  address: string;
  operator: string;
  amountDue: number;
  dueDate: string;
  paymentMethod: string;
  licenseId: string;
  status: 'paid' | 'due_soon' | 'overdue';
  paymentInfo: string;
}

const mockPayments: VenuePayment[] = [
  {
    id: 1,
    city: 'Bellevue',
    type: 'Headquarters Campus',
    address: 'Tel Tech Campus, 12920 SE 38th St',
    operator: 'Tel Tech Corporation',
    amountDue: 103344,
    dueDate: '2025-03-31',
    paymentMethod: 'Quarterly Wire Transfer',
    licenseId: 'HQ-2022-001',
    status: 'due_soon',
    paymentInfo: 'Quarterly Campus Payment'
  },
  {
    id: 2,
    city: 'Atlanta',
    type: 'Regional Hub',
    address: 'Tel Tech Regional Center, 3424 Peachtree Rd NE',
    operator: 'Tel Tech Corporation',
    amountDue: 4241,
    dueDate: '2025-02-01',
    paymentMethod: 'Monthly ACH Auto-Pay',
    licenseId: 'REG-2022-045',
    status: 'overdue',
    paymentInfo: 'Monthly Regional Hub Payment'
  },
  {
    id: 3,
    city: 'New York',
    type: 'Engineering Center',
    address: 'Tel Tech NYC, 101 Avenue of the Americas',
    operator: 'Tel Tech Corporation',
    amountDue: 11241,
    dueDate: '2025-01-15',
    paymentMethod: 'Monthly Auto-Pay',
    licenseId: 'ENG-2023-012',
    status: 'paid',
    paymentInfo: 'Monthly Engineering Center Payment'
  },
  {
    id: 4,
    city: 'Seattle',
    type: 'Partnership Hub',
    address: 'Tel Tech Partnership Center, 15010 NE 36th St',
    operator: 'Tel Tech Corporation',
    amountDue: 10002,
    dueDate: '2025-02-28',
    paymentMethod: 'Quarterly Invoice',
    licenseId: 'PART-2023-008',
    status: 'due_soon',
    paymentInfo: 'Quarterly Partnership Payment'
  },
  {
    id: 5,
    city: 'London',
    type: 'Global Finance Center',
    address: 'Canary Wharf, Level 39, One Canada Square',
    operator: 'Level39 Financial District',
    amountDue: 9420,
    dueDate: '2025-01-31',
    paymentMethod: 'Monthly Sterling Transfer',
    licenseId: 'FIN-2022-020',
    status: 'overdue',
    paymentInfo: 'Monthly Finance Center Payment'
  },
  {
    id: 6,
    city: 'Dallas',
    type: 'Innovation Lab',
    address: 'Deep Ellum Innovation District, 2600 Commerce St',
    operator: 'Dallas Innovation Alliance',
    amountDue: 16266,
    dueDate: '2025-06-30',
    paymentMethod: 'Bi-Annual Transfer',
    licenseId: 'LAB-2023-034',
    status: 'paid',
    paymentInfo: 'Bi-Annual Lab Payment'
  },
  {
    id: 7,
    city: 'Toronto',
    type: 'North America Regional',
    address: 'Financial District, 181 Bay St, Suite 4400',
    operator: 'Brookfield Properties',
    amountDue: 6180,
    dueDate: '2025-02-15',
    paymentMethod: 'Monthly CAD Transfer',
    licenseId: 'NA-2023-067',
    status: 'due_soon',
    paymentInfo: 'Monthly Regional Payment'
  },
  {
    id: 8,
    city: 'Dublin',
    type: 'EMEA Headquarters',
    address: 'Dublin Financial Centre, Custom House Quay',
    operator: 'IFSC Development Authority',
    amountDue: 5260,
    dueDate: '2025-03-15',
    paymentMethod: 'Monthly EUR Transfer',
    licenseId: 'EMEA-2023-089',
    status: 'due_soon',
    paymentInfo: 'Monthly EMEA HQ Payment'
  }
];

interface PaymentManagementProps {
  onAIAssistantOpen?: () => void;
  isAIDrawerOpen?: boolean;
}

export function PaymentManagement({
  onAIAssistantOpen = () => {},
  isAIDrawerOpen = false
}: PaymentManagementProps) {
  const [payments] = useState<VenuePayment[]>(mockPayments);
  const [cityFilter, setCityFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [operatorFilter, setOperatorFilter] = useState('all');
  const [termEndFilter, setTermEndFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Modal states
  const [showPaymentDetails, setShowPaymentDetails] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<VenuePayment | null>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showLicenseModal, setShowLicenseModal] = useState(false);

  // Filter options come from the rows actually in the table, and matching is exact.
  const uniqueSorted = (xs: string[]) => Array.from(new Set(xs.filter(Boolean))).sort((a, b) => a.localeCompare(b));
  const cityOptions = uniqueSorted(payments.map((p) => p.city));
  const typeOptions = uniqueSorted(payments.map((p) => p.type));
  const operatorOptions = uniqueSorted(payments.map((p) => p.operator));
  // Term end comes from the property's license (same days-to-expiry as the License Tracker).
  const TERM_DAYS_BY_CITY: Record<string, number> = { Bellevue: 89, Atlanta: 156, 'New York': 245, Seattle: 298, London: 398, Dallas: 456, Dublin: 340, Toronto: 520 };
  const TERM_WINDOWS: Record<string, number> = { '30days': 30, '90days': 90, '1year': 365 };

  const filteredPayments = payments.filter(payment => {
    const matchesCity = cityFilter === 'all' || payment.city === cityFilter;
    const matchesType = typeFilter === 'all' || payment.type === typeFilter;
    const matchesOperator = operatorFilter === 'all' || payment.operator === operatorFilter;
    const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;
    const days = TERM_DAYS_BY_CITY[payment.city];
    const matchesTerm = termEndFilter === 'all' || (days != null && days >= 0 && days <= TERM_WINDOWS[termEndFilter]);
    return matchesCity && matchesType && matchesOperator && matchesStatus && matchesTerm;
  });

  // Calculate metrics
  const totalAmountDue = payments.reduce((sum, payment) => sum + payment.amountDue, 0);
  const totalPaidThisCycle = payments.filter(p => p.status === 'paid').reduce((sum, payment) => sum + payment.amountDue, 0);
  const overduePayments = payments.filter(p => p.status === 'overdue').reduce((sum, payment) => sum + payment.amountDue, 0);

  // Pie chart data
  const paidCount = payments.filter(p => p.status === 'paid').length;
  const dueSoonCount = payments.filter(p => p.status === 'due_soon').length;
  const overdueCount = payments.filter(p => p.status === 'overdue').length;

  const pieChartData = [
    { name: 'Paid', value: paidCount, color: '#005b94' },
    { name: 'Due Soon', value: dueSoonCount + overdueCount, color: '#99c7e3' },
  ];

  const getStatusBadge = (status: string) => {
    if (status === 'paid') return <StatusBadge label="Paid" tone="green" />;
    if (status === 'due_soon') return <StatusBadge label="Due Soon" tone="amber" />;
    if (status === 'overdue') return <StatusBadge label="Overdue" tone="red" />;
    return <StatusBadge label="Unknown" tone="slate" />;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Payment action handlers
  const handleViewDetails = (payment: VenuePayment) => {
    setSelectedPayment(payment);
    setShowPaymentDetails(true);
  };

  const handleAssignUser = (payment: VenuePayment) => {
    setSelectedPayment(payment);
    setShowAssignModal(true);
  };

  const handleInitiatePayment = (payment: VenuePayment) => {
    // Navigate to License Details modal for payment initiation
    setSelectedPayment(payment);
    setShowLicenseModal(true);
  };

  const handleAssignOwner = (email: string) => {
    console.log('Assigned payment to:', email);
    // In a real app, this would update the payment assignment
  };

  const handlePaymentInitiation = (paymentData: { paymentMethod: string; paidBy: string }) => {
    console.log('Payment initiated:', paymentData);
    // In a real app, this would process the payment
    // For now, we'll just close the modal and potentially update the payment status
  };

  const handleCloseLicenseModal = () => {
    setShowLicenseModal(false);
    setSelectedPayment(null);
  };

  const handleSaveLicense = (licenseData: any) => {
    console.log('License data saved:', licenseData);
    handleCloseLicenseModal();
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <PageHeader
        variant="light"
        breadcrumb={["License Administrator"]}
        maxWidth={1280}
        icon={<CreditCard className="h-6 w-6" />}
        title="Venue Payments"
        subtitle="View and manage all upcoming workspace payment obligations in one place."
      >
        <Button
          variant="outline"
          className="bg-white text-gray-700 hover:bg-gray-50"
          style={{ fontSize: '13px', fontWeight: 500, fontFamily: 'Inter, sans-serif', borderColor: '#d1d5db', borderRadius: 12, height: 36 }}
        >
          Export Data
        </Button>
      </PageHeader>

      {/* Main Content */}
      <div className="px-8 pt-4 pb-12 max-w-7xl mx-auto">
        <div>
            {/* Summary Cards Section */}
            <div className="mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Total Amount Due */}
                <div className="lg:col-span-1">
                  <div className="ls-card p-5 h-full">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#e6f1f8', border: '1px solid #cce3f1' }}>
                        <DollarSign className="w-5 h-5" style={{ color: '#004d7d' }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="mb-1" style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', color: '#6b7280' }}>
                          Total Amount Due
                        </p>
                        <div className="leading-none mb-1" style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', color: '#002238', fontVariantNumeric: 'tabular-nums' }}>
                          {formatCurrency(totalAmountDue)}
                        </div>
                        <p style={{ fontSize: 12, color: '#6b7280' }}>
                          Across all venues
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Total Paid (This Cycle) */}
                <div className="lg:col-span-1">
                  <div className="ls-card p-5 h-full">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
                        <CheckCircle className="w-5 h-5" style={{ color: '#047857' }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="mb-1" style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', color: '#6b7280' }}>
                          Total Paid
                        </p>
                        <div className="leading-none mb-1" style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', color: '#002238', fontVariantNumeric: 'tabular-nums' }}>
                          {formatCurrency(totalPaidThisCycle)}
                        </div>
                        <p style={{ fontSize: 12, color: '#6b7280' }}>
                          This billing cycle
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Overdue Payments */}
                <div className="lg:col-span-1">
                  <div className="ls-card p-5 h-full">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#fef2f2', border: '1px solid #fecaca' }}>
                        <AlertTriangle className="w-5 h-5" style={{ color: '#b91c1c' }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="mb-1" style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', color: '#6b7280' }}>
                          Overdue Payments
                        </p>
                        <div className="leading-none mb-1" style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', color: '#002238', fontVariantNumeric: 'tabular-nums' }}>
                          {formatCurrency(overduePayments)}
                        </div>
                        <p style={{ fontSize: 12, color: '#6b7280' }}>
                          Requires immediate attention
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Status */}
                <div className="lg:col-span-1">
                  <div className="ls-card p-5 h-full">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#f5f3ff', border: '1px solid #ddd6fe' }}>
                        <CreditCard className="w-5 h-5" style={{ color: '#6d28d9' }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="mb-2" style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', color: '#6b7280' }}>
                          Payment Status
                        </p>
                        
                        {/* Pie Chart and Legend */}
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 flex-shrink-0">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={pieChartData}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={0}
                                  outerRadius={32}
                                  paddingAngle={2}
                                  dataKey="value"
                                  stroke="#ffffff"
                                  strokeWidth={2}
                                >
                                  {pieChartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                  ))}
                                </Pie>
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                          
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full" style={{ background: "#005b94" }}></div>
                              <span className="text-xs text-foreground font-medium">
                                {paidCount} Paid
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full" style={{ background: "#99c7e3" }}></div>
                              <span className="text-xs text-foreground font-medium">
                                {dueSoonCount + overdueCount} Due
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="ls-card overflow-hidden">
            {/* Filter Section */}
            <div className="px-5 py-4 border-b" style={{ borderColor: '#f3f4f6' }}>
              <div className="flex flex-wrap gap-3 items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  <Select value={cityFilter} onValueChange={setCityFilter}>
                    <SelectTrigger className="w-36 bg-white border" style={{ height: 36, borderRadius: 10, borderColor: '#d1d5db', fontSize: '13px', fontWeight: 500, color: '#374151', fontFamily: 'Inter, sans-serif' }}>
                      <SelectValue placeholder="City" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Cities</SelectItem>
                      {cityOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                    </SelectContent>
                  </Select>

                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-36 bg-white border" style={{ height: 36, borderRadius: 10, borderColor: '#d1d5db', fontSize: '13px', fontWeight: 500, color: '#374151', fontFamily: 'Inter, sans-serif' }}>
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {typeOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                    </SelectContent>
                  </Select>

                  <Select value={operatorFilter} onValueChange={setOperatorFilter}>
                    <SelectTrigger className="w-36 bg-white border" style={{ height: 36, borderRadius: 10, borderColor: '#d1d5db', fontSize: '13px', fontWeight: 500, color: '#374151', fontFamily: 'Inter, sans-serif' }}>
                      <SelectValue placeholder="Operator" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Operators</SelectItem>
                      {operatorOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                    </SelectContent>
                  </Select>

                  <Select value={termEndFilter} onValueChange={setTermEndFilter}>
                    <SelectTrigger className="w-36 bg-white border" style={{ height: 36, borderRadius: 10, borderColor: '#d1d5db', fontSize: '13px', fontWeight: 500, color: '#374151', fontFamily: 'Inter, sans-serif' }}>
                      <SelectValue placeholder="Term End" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Terms</SelectItem>
                      <SelectItem value="30days">Ends within 30 days</SelectItem>
                      <SelectItem value="90days">Ends within 90 days</SelectItem>
                      <SelectItem value="1year">Ends within 1 year</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-36 bg-white border" style={{ height: 36, borderRadius: 10, borderColor: '#d1d5db', fontSize: '13px', fontWeight: 500, color: '#374151', fontFamily: 'Inter, sans-serif' }}>
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="due_soon">Due Soon</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  variant="outline"
                  className="bg-white hover:bg-gray-50 flex items-center gap-2"
                  style={{ height: 36, borderRadius: 12, borderColor: '#d1d5db', color: '#374151', fontSize: '13px', fontWeight: 500, fontFamily: 'Inter, sans-serif' }}
                >
                  <Download className="h-4 w-4" />
                  Export Invoices
                </Button>
              </div>
            </div>

            {/* Payments Table */}
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow 
                    className="border-b"
                    style={{ borderColor: '#f3f4f6' }}
                  >
                    <TableHead 
                      className="text-left py-3 px-4"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}
                    >
                      City
                    </TableHead>
                    <TableHead 
                      className="text-left py-3 px-4"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}
                    >
                      Type
                    </TableHead>
                    <TableHead 
                      className="text-left py-3 px-4"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}
                    >
                      Address
                    </TableHead>
                    <TableHead 
                      className="text-left py-3 px-4"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}
                    >
                      Operator
                    </TableHead>
                    <TableHead 
                      className="text-left py-3 px-4"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}
                    >
                      Amount Due
                    </TableHead>
                    <TableHead 
                      className="text-left py-3 px-4"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}
                    >
                      Due Date
                    </TableHead>
                    <TableHead 
                      className="text-left py-3 px-4"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}
                    >
                      Payment Method
                    </TableHead>
                    <TableHead 
                      className="text-left py-3 px-4"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}
                    >
                      License ID
                    </TableHead>
                    <TableHead 
                      className="text-left py-3 px-4"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}
                    >
                      Status
                    </TableHead>
                    <TableHead 
                      className="text-left py-3 px-4"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}
                    >
                      Payment Info
                    </TableHead>
                    <TableHead 
                      className="text-left py-3 px-4"
                      style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}
                    >
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayments.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={11} className="py-12 text-center" style={{ color: '#9CA3AF', fontSize: 14, fontFamily: 'Inter, sans-serif' }}>
                        No payments match your filters.
                      </TableCell>
                    </TableRow>
                  )}
                  {filteredPayments.map((payment, index) => (
                    <TableRow 
                      key={payment.id}
                      className="border-b hover:bg-gray-50 transition-colors"
                      style={{ borderColor: '#f3f4f6' }}
                    >
                      <TableCell 
                        className="py-3 px-4"
                        style={{ fontSize: '13px', fontWeight: 400, color: '#374151', fontFamily: 'Inter, sans-serif' }}
                      >
                        {payment.city}
                      </TableCell>
                      <TableCell 
                        className="py-3 px-4"
                        style={{ fontSize: '13px', fontWeight: 400, color: '#374151', fontFamily: 'Inter, sans-serif' }}
                      >
                        {payment.type}
                      </TableCell>
                      <TableCell 
                        className="py-3 px-4"
                        style={{ fontSize: '13px', fontWeight: 400, color: '#374151', fontFamily: 'Inter, sans-serif' }}
                      >
                        {payment.address}
                      </TableCell>
                      <TableCell 
                        className="py-3 px-4"
                        style={{ fontSize: '13px', fontWeight: 400, color: '#374151', fontFamily: 'Inter, sans-serif' }}
                      >
                        {payment.operator}
                      </TableCell>
                      <TableCell 
                        className="py-3 px-4"
                        style={{ fontSize: '13px', fontWeight: 600, color: '#1f2937', fontFamily: 'Inter, sans-serif', fontVariantNumeric: 'tabular-nums' }}
                      >
                        {formatCurrency(payment.amountDue)}
                      </TableCell>
                      <TableCell 
                        className="py-3 px-4"
                        style={{ fontSize: '13px', fontWeight: 400, color: '#374151', fontFamily: 'Inter, sans-serif' }}
                      >
                        {formatDate(payment.dueDate)}
                      </TableCell>
                      <TableCell 
                        className="py-3 px-4"
                        style={{ fontSize: '13px', fontWeight: 400, color: '#374151', fontFamily: 'Inter, sans-serif' }}
                      >
                        {payment.paymentMethod}
                      </TableCell>
                      <TableCell 
                        className="py-3 px-4"
                        style={{ fontSize: '13px', fontWeight: 400, color: '#374151', fontFamily: 'Inter, sans-serif' }}
                      >
                        {payment.licenseId}
                      </TableCell>
                      <TableCell className="py-3 px-4">
                        {getStatusBadge(payment.status)}
                      </TableCell>
                      <TableCell 
                        className="py-3 px-4"
                        style={{ fontSize: '12px', fontWeight: 400, color: '#6B7280', fontFamily: 'Inter, sans-serif' }}
                      >
                        {payment.paymentInfo}
                      </TableCell>
                      <TableCell className="py-3 px-4">
                        <PaymentActionsDropdown
                          payment={payment}
                          onViewDetails={handleViewDetails}
                          onAssignUser={handleAssignUser}
                          onInitiatePayment={handleInitiatePayment}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            </div>
        </div>
      </div>

      {/* Payment Details Modal */}
      <PaymentDetailsModal
        isOpen={showPaymentDetails}
        onClose={() => {
          setShowPaymentDetails(false);
          setSelectedPayment(null);
        }}
        onInitiatePayment={handlePaymentInitiation}
        payment={selectedPayment}
      />

      {/* Assign Owner Modal */}
      <AssignOwnerModal
        isOpen={showAssignModal}
        onClose={() => {
          setShowAssignModal(false);
          setSelectedPayment(null);
        }}
        onAssign={handleAssignOwner}
        taskName={
          selectedPayment 
            ? `Payment for ${selectedPayment.address}`
            : undefined
        }
      />

      {/* License Detail Modal for Payment Initiation */}
      <LicenseDetailModal
        isOpen={showLicenseModal}
        onClose={handleCloseLicenseModal}
        onSave={handleSaveLicense}
        licenseData={selectedPayment ? {
          id: selectedPayment.id,
          city: selectedPayment.city,
          type: selectedPayment.type,
          address: selectedPayment.address,
          operator: selectedPayment.operator,
          status: selectedPayment.status === 'paid' ? 'Active' : 'Payment Due',
          cost: selectedPayment.amountDue,
          startDate: '2024-01-01',
          endDate: selectedPayment.dueDate,
          name: `${selectedPayment.city} - ${selectedPayment.type}`,
          property: selectedPayment.operator,
          location: selectedPayment.city,
          monthlyRent: selectedPayment.amountDue,
          squareFootage: 5000,
          renewalStatus: 'Active'
        } : null}
      />
    </div>
  );
}