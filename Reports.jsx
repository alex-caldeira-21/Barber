import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { 
  BarChart3, 
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Calendar,
  Download,
  Filter
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import '../App.css'

export default function Reports() {
  const [reportData, setReportData] = useState({
    revenue: [],
    appointments: [],
    popularServices: [],
    employeePerformance: [],
    paymentMethods: []
  })
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
    end: new Date().toISOString().split('T')[0] // today
  })
  const [summary, setSummary] = useState({
    totalRevenue: 0,
    totalAppointments: 0,
    totalClients: 0,
    averageTicket: 0,
    growthRate: 0
  })

  useEffect(() => {
    fetchReportData()
  }, [dateRange])

  const fetchReportData = async () => {
    try {
      const [revenueRes, appointmentsRes, servicesRes, employeeRes] = await Promise.all([
        fetch(`/api/dashboard/revenue-chart?start_date=${dateRange.start}&end_date=${dateRange.end}`),
        fetch(`/api/dashboard/appointments-chart?start_date=${dateRange.start}&end_date=${dateRange.end}`),
        fetch('/api/dashboard/popular-services'),
        fetch('/api/dashboard/employee-performance')
      ])

      const [revenueData, appointmentsData, servicesData, employeeData] = await Promise.all([
        revenueRes.json(),
        appointmentsRes.json(),
        servicesRes.json(),
        employeeRes.json()
      ])

      // Mock payment methods data
      const paymentMethodsData = [
        { name: 'PIX', value: 45, color: '#8884d8' },
        { name: 'Cartão Débito', value: 25, color: '#82ca9d' },
        { name: 'Cartão Crédito', value: 20, color: '#ffc658' },
        { name: 'Dinheiro', value: 10, color: '#ff7300' }
      ]

      setReportData({
        revenue: revenueData,
        appointments: appointmentsData,
        popularServices: servicesData,
        employeePerformance: employeeData,
        paymentMethods: paymentMethodsData
      })

      // Calculate summary
      const totalRevenue = revenueData.reduce((sum, item) => sum + item.revenue, 0)
      const totalAppointments = appointmentsData.reduce((sum, item) => sum + item.appointments, 0)
      const averageTicket = totalAppointments > 0 ? totalRevenue / totalAppointments : 0
      
      setSummary({
        totalRevenue,
        totalAppointments,
        totalClients: 50, // Mock data
        averageTicket,
        growthRate: 12.5 // Mock growth rate
      })

      setLoading(false)
    } catch (error) {
      console.error('Erro ao carregar relatórios:', error)
      setLoading(false)
    }
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit'
    })
  }

  const exportReport = () => {
    // Mock export functionality
    alert('Funcionalidade de exportação será implementada em breve!')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Carregando relatórios...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600">Análise de performance e métricas do negócio</p>
        </div>
        
        <div className="flex space-x-2">
          <Button variant="outline" onClick={exportReport}>
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filtros
          </Button>
        </div>
      </div>

      {/* Date Range Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            <div>
              <Label htmlFor="start_date">Data Inicial</Label>
              <Input
                id="start_date"
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="end_date">Data Final</Label>
              <Input
                id="end_date"
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={fetchReportData}>
                Atualizar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Receita Total</p>
                <p className="text-2xl font-bold text-primary">{formatCurrency(summary.totalRevenue)}</p>
              </div>
              <div className="bg-primary/10 p-3 rounded-lg">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div className="flex items-center mt-2">
              <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
              <span className="text-xs text-green-600">+{summary.growthRate}% vs mês anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Agendamentos</p>
                <p className="text-2xl font-bold text-blue-600">{summary.totalAppointments}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <div className="flex items-center mt-2">
              <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
              <span className="text-xs text-green-600">+8% vs mês anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Clientes Ativos</p>
                <p className="text-2xl font-bold text-green-600">{summary.totalClients}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <Users className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <div className="flex items-center mt-2">
              <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
              <span className="text-xs text-green-600">+15% vs mês anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ticket Médio</p>
                <p className="text-2xl font-bold text-purple-600">{formatCurrency(summary.averageTicket)}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <BarChart3 className="h-5 w-5 text-purple-600" />
              </div>
            </div>
            <div className="flex items-center mt-2">
              <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
              <span className="text-xs text-red-600">-2% vs mês anterior</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Receita por Dia</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={reportData.revenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={formatDate}
                />
                <YAxis tickFormatter={(value) => `R$ ${value}`} />
                <Tooltip 
                  labelFormatter={formatDate}
                  formatter={(value) => [formatCurrency(value), 'Receita']}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#8B4B8C" 
                  strokeWidth={2}
                  dot={{ fill: '#8B4B8C' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Appointments Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Agendamentos por Dia</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={reportData.appointments}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={formatDate}
                />
                <YAxis />
                <Tooltip 
                  labelFormatter={formatDate}
                  formatter={(value) => [value, 'Agendamentos']}
                />
                <Bar dataKey="appointments" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Popular Services */}
        <Card>
          <CardHeader>
            <CardTitle>Serviços Mais Populares</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {reportData.popularServices.map((service, index) => (
                <div key={service.service_name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="bg-primary/10 p-2 rounded-lg">
                      <span className="text-sm font-bold text-primary">#{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium">{service.service_name}</p>
                      <p className="text-sm text-gray-600">{service.total_appointments} agendamentos</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">{formatCurrency(service.total_revenue)}</p>
                    <p className="text-sm text-gray-600">receita</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Payment Methods */}
        <Card>
          <CardHeader>
            <CardTitle>Formas de Pagamento</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={reportData.paymentMethods}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {reportData.paymentMethods.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Employee Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Performance dos Funcionários</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reportData.employeePerformance.map((employee) => (
              <div key={employee.employee_name} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold">{employee.employee_name}</h3>
                  <Badge variant="outline">{employee.total_appointments} agendamentos</Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Receita:</span>
                    <span className="font-medium">{formatCurrency(employee.total_revenue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Ticket Médio:</span>
                    <span className="font-medium">
                      {formatCurrency(employee.total_revenue / (employee.total_appointments || 1))}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Comissão:</span>
                    <span className="font-medium text-green-600">
                      {formatCurrency(employee.total_revenue * 0.3)} {/* 30% commission */}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Insights e Recomendações</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-blue-900">Crescimento</h3>
              </div>
              <p className="text-sm text-blue-800">
                Sua receita cresceu {summary.growthRate}% no último mês. Continue investindo em marketing para manter o crescimento.
              </p>
            </div>
            
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Users className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold text-green-900">Fidelização</h3>
              </div>
              <p className="text-sm text-green-800">
                {Math.round(summary.totalClients * 0.7)} clientes retornaram este mês. Considere um programa de fidelidade.
              </p>
            </div>
            
            <div className="p-4 bg-yellow-50 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Calendar className="h-5 w-5 text-yellow-600" />
                <h3 className="font-semibold text-yellow-900">Horários</h3>
              </div>
              <p className="text-sm text-yellow-800">
                Terças e quartas têm menor movimento. Considere promoções especiais para esses dias.
              </p>
            </div>
            
            <div className="p-4 bg-purple-50 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <BarChart3 className="h-5 w-5 text-purple-600" />
                <h3 className="font-semibold text-purple-900">Serviços</h3>
              </div>
              <p className="text-sm text-purple-800">
                Cortes são seu serviço mais popular. Considere pacotes combinados com outros tratamentos.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

