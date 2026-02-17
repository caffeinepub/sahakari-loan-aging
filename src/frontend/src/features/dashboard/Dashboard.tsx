import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCurrentPeriod } from '@/features/periods/useCurrentPeriod';
import { computePortfolioMetrics, getTopBorrowers } from '@/features/analytics/portfolioMetrics';
import { computeBucketDistribution, assignBucket } from '@/features/analytics/agingBuckets';
import { computeRiskScore, computeRiskDistribution } from '@/features/risk/riskModel';
import { TrendingUp, TrendingDown, DollarSign, AlertTriangle, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

export default function Dashboard() {
  const { currentPeriod } = useCurrentPeriod();

  const enrichedData = useMemo(() => {
    if (!currentPeriod) return [];
    return currentPeriod.data.map((record) => ({
      ...record,
      bucket: assignBucket(record.overdue_days),
      risk: computeRiskScore(record),
    }));
  }, [currentPeriod]);

  const metrics = useMemo(() => {
    if (!enrichedData.length) return null;
    return computePortfolioMetrics(enrichedData);
  }, [enrichedData]);

  const bucketDistribution = useMemo(() => {
    if (!enrichedData.length) return [];
    return computeBucketDistribution(enrichedData);
  }, [enrichedData]);

  const riskDistribution = useMemo(() => {
    if (!enrichedData.length) return null;
    return computeRiskDistribution(enrichedData);
  }, [enrichedData]);

  const topBorrowers = useMemo(() => {
    if (!enrichedData.length) return [];
    return getTopBorrowers(enrichedData, 10);
  }, [enrichedData]);

  if (!currentPeriod || !metrics) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No period loaded. Please import data first.</p>
      </div>
    );
  }

  const COLORS = ['oklch(var(--chart-1))', 'oklch(var(--chart-2))', 'oklch(var(--chart-3))', 'oklch(var(--chart-4))', 'oklch(var(--chart-5))'];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">{currentPeriod.name}</h2>
        <p className="text-muted-foreground">
          {new Date(currentPeriod.createdAt).toLocaleDateString()} • {metrics.totalLoans.toLocaleString()} loans
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">NPR {(metrics.totalOutstanding / 1000000).toFixed(2)}M</div>
            <p className="text-xs text-muted-foreground">{metrics.totalLoans.toLocaleString()} active loans</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">PAR &gt; 30</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.par30Percentage.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">NPR {(metrics.par30 / 1000000).toFixed(2)}M at risk</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">PAR &gt; 90</CardTitle>
            <TrendingDown className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.par90Percentage.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">NPR {(metrics.par90 / 1000000).toFixed(2)}M overdue</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weighted DPD</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.weightedDPD.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">Average days past due</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="aging" className="space-y-4">
        <TabsList>
          <TabsTrigger value="aging">Aging Analysis</TabsTrigger>
          <TabsTrigger value="risk">Risk Distribution</TabsTrigger>
          <TabsTrigger value="top">Top Borrowers</TabsTrigger>
        </TabsList>

        <TabsContent value="aging" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Loan Aging Distribution</CardTitle>
              <CardDescription>Outstanding principal by aging bucket</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={bucketDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip formatter={(value: number) => `NPR ${(value / 1000000).toFixed(2)}M`} />
                  <Bar dataKey="totalOutstanding" fill="oklch(var(--chart-1))" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            {bucketDistribution.map((bucket, idx) => (
              <Card key={bucket.bucket}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">{bucket.label}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{bucket.count.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    NPR {(bucket.totalOutstanding / 1000000).toFixed(2)}M ({bucket.percentage.toFixed(1)}%)
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="risk" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Risk Category Distribution</CardTitle>
              <CardDescription>Number of loans by risk level</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={Object.entries(riskDistribution || {}).map(([name, value]) => ({ name, value }))}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={120}
                    fill="oklch(var(--chart-1))"
                    dataKey="value"
                  >
                    {Object.keys(riskDistribution || {}).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="top" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top 10 Borrowers by Outstanding</CardTitle>
              <CardDescription>Largest loan balances in the portfolio</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topBorrowers.map((borrower, idx) => (
                  <div key={borrower.loan_id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="font-medium">{borrower.member_name}</p>
                        <p className="text-sm text-muted-foreground">Loan ID: {borrower.loan_id}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">NPR {(borrower.outstanding_principal / 1000).toFixed(0)}K</p>
                      <p className="text-sm text-muted-foreground">{borrower.overdue_days} days overdue</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
