import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { 
  ShoppingCart, 
  Search,
  Plus,
  Edit,
  Trash2,
  DollarSign,
  Calendar,
  User,
  Package
} from 'lucide-react'
import '../App.css'

export default function Sales() {
  const [sales, setSales] = useState([])
  const [clients, setClients] = useState([])
  const [products, setProducts] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSale, setEditingSale] = useState(null)
  const [formData, setFormData] = useState({
    client_id: '',
    payment_method: 'dinheiro',
    discount: '',
    notes: '',
    items: []
  })
  const [newItem, setNewItem] = useState({
    type: 'service', // service or product
    item_id: '',
    quantity: 1,
    price: ''
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [salesRes, clientsRes, productsRes, servicesRes] = await Promise.all([
        fetch('/api/sales'),
        fetch('/api/clients'),
        fetch('/api/products'),
        fetch('/api/services')
      ])
      
      const [salesData, clientsData, productsData, servicesData] = await Promise.all([
        salesRes.json(),
        clientsRes.json(),
        productsRes.json(),
        servicesRes.json()
      ])

      setSales(salesData)
      setClients(clientsData)
      setProducts(productsData)
      setServices(servicesData)
      setLoading(false)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const url = editingSale ? `/api/sales/${editingSale.id}` : '/api/sales'
      const method = editingSale ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          discount: formData.discount ? parseFloat(formData.discount) : 0
        }),
      })

      if (response.ok) {
        fetchData()
        setIsDialogOpen(false)
        resetForm()
      } else {
        const error = await response.json()
        alert(error.error || 'Erro ao salvar venda')
      }
    } catch (error) {
      console.error('Erro ao salvar venda:', error)
      alert('Erro ao salvar venda')
    }
  }

  const addItem = () => {
    if (!newItem.item_id || !newItem.price) {
      alert('Selecione um item e defina o preço')
      return
    }

    const item = {
      ...newItem,
      quantity: parseInt(newItem.quantity),
      price: parseFloat(newItem.price),
      id: Date.now() // temporary ID
    }

    // Get item name
    if (newItem.type === 'service') {
      const service = services.find(s => s.id === parseInt(newItem.item_id))
      item.name = service?.name || 'Serviço'
    } else {
      const product = products.find(p => p.id === parseInt(newItem.item_id))
      item.name = product?.name || 'Produto'
    }

    setFormData({
      ...formData,
      items: [...formData.items, item]
    })

    setNewItem({
      type: 'service',
      item_id: '',
      quantity: 1,
      price: ''
    })
  }

  const removeItem = (itemId) => {
    setFormData({
      ...formData,
      items: formData.items.filter(item => item.id !== itemId)
    })
  }

  const handleEdit = (sale) => {
    setEditingSale(sale)
    setFormData({
      client_id: sale.client_id.toString(),
      payment_method: sale.payment_method,
      discount: sale.discount ? sale.discount.toString() : '',
      notes: sale.notes || '',
      items: sale.items || []
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (saleId) => {
    if (confirm('Tem certeza que deseja cancelar esta venda?')) {
      try {
        const response = await fetch(`/api/sales/${saleId}`, {
          method: 'DELETE',
        })

        if (response.ok) {
          fetchData()
        } else {
          alert('Erro ao cancelar venda')
        }
      } catch (error) {
        console.error('Erro ao cancelar venda:', error)
        alert('Erro ao cancelar venda')
      }
    }
  }

  const resetForm = () => {
    setFormData({
      client_id: '',
      payment_method: 'dinheiro',
      discount: '',
      notes: '',
      items: []
    })
    setNewItem({
      type: 'service',
      item_id: '',
      quantity: 1,
      price: ''
    })
    setEditingSale(null)
  }

  const filteredSales = sales.filter(sale =>
    sale.client_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.payment_method?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getTotalItems = () => {
    return formData.items.reduce((sum, item) => sum + (item.quantity * item.price), 0)
  }

  const getTotalWithDiscount = () => {
    const total = getTotalItems()
    const discount = formData.discount ? parseFloat(formData.discount) : 0
    return total - discount
  }

  const paymentMethodLabels = {
    'dinheiro': 'Dinheiro',
    'cartao_debito': 'Cartão de Débito',
    'cartao_credito': 'Cartão de Crédito',
    'pix': 'PIX',
    'transferencia': 'Transferência'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Carregando vendas...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vendas</h1>
          <p className="text-gray-600">{sales.length} vendas realizadas</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center space-x-2" onClick={resetForm}>
              <Plus className="h-4 w-4" />
              <span>Nova Venda</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingSale ? 'Editar Venda' : 'Nova Venda'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="client_id">Cliente *</Label>
                  <select
                    id="client_id"
                    value={formData.client_id}
                    onChange={(e) => setFormData({...formData, client_id: e.target.value})}
                    className="w-full p-2 border rounded-md"
                    required
                  >
                    <option value="">Selecione um cliente</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>
                        {client.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="payment_method">Forma de Pagamento</Label>
                  <select
                    id="payment_method"
                    value={formData.payment_method}
                    onChange={(e) => setFormData({...formData, payment_method: e.target.value})}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="dinheiro">Dinheiro</option>
                    <option value="cartao_debito">Cartão de Débito</option>
                    <option value="cartao_credito">Cartão de Crédito</option>
                    <option value="pix">PIX</option>
                    <option value="transferencia">Transferência</option>
                  </select>
                </div>
              </div>

              {/* Add Items Section */}
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">Adicionar Itens</h3>
                <div className="grid grid-cols-5 gap-2 mb-3">
                  <div>
                    <Label>Tipo</Label>
                    <select
                      value={newItem.type}
                      onChange={(e) => setNewItem({...newItem, type: e.target.value, item_id: '', price: ''})}
                      className="w-full p-2 border rounded-md text-sm"
                    >
                      <option value="service">Serviço</option>
                      <option value="product">Produto</option>
                    </select>
                  </div>
                  <div>
                    <Label>Item</Label>
                    <select
                      value={newItem.item_id}
                      onChange={(e) => {
                        const itemId = e.target.value
                        let price = ''
                        if (itemId) {
                          if (newItem.type === 'service') {
                            const service = services.find(s => s.id === parseInt(itemId))
                            price = service?.price || ''
                          } else {
                            const product = products.find(p => p.id === parseInt(itemId))
                            price = product?.price || ''
                          }
                        }
                        setNewItem({...newItem, item_id: itemId, price: price.toString()})
                      }}
                      className="w-full p-2 border rounded-md text-sm"
                    >
                      <option value="">Selecione</option>
                      {newItem.type === 'service' 
                        ? services.map(service => (
                            <option key={service.id} value={service.id}>
                              {service.name}
                            </option>
                          ))
                        : products.map(product => (
                            <option key={product.id} value={product.id}>
                              {product.name}
                            </option>
                          ))
                      }
                    </select>
                  </div>
                  <div>
                    <Label>Qtd</Label>
                    <Input
                      type="number"
                      min="1"
                      value={newItem.quantity}
                      onChange={(e) => setNewItem({...newItem, quantity: e.target.value})}
                      className="text-sm"
                    />
                  </div>
                  <div>
                    <Label>Preço</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newItem.price}
                      onChange={(e) => setNewItem({...newItem, price: e.target.value})}
                      className="text-sm"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button type="button" onClick={addItem} size="sm" className="w-full">
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {/* Items List */}
                {formData.items.length > 0 && (
                  <div className="space-y-2 mb-4">
                    <h4 className="font-medium">Itens da Venda:</h4>
                    {formData.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div className="flex-1">
                          <span className="font-medium">{item.name}</span>
                          <span className="text-sm text-gray-600 ml-2">
                            {item.quantity}x {formatCurrency(item.price)} = {formatCurrency(item.quantity * item.price)}
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeItem(item.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="discount">Desconto (R$)</Label>
                  <Input
                    id="discount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.discount}
                    onChange={(e) => setFormData({...formData, discount: e.target.value})}
                  />
                </div>
                <div className="flex items-end">
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Subtotal: {formatCurrency(getTotalItems())}</div>
                    <div className="text-lg font-bold">Total: {formatCurrency(getTotalWithDiscount())}</div>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Observações</Label>
                <Input
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Observações sobre a venda..."
                />
              </div>

              <div className="flex space-x-2">
                <Button type="submit" className="flex-1" disabled={formData.items.length === 0}>
                  {editingSale ? 'Atualizar' : 'Finalizar Venda'}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Buscar por cliente ou forma de pagamento..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Sales Grid */}
      <div className="grid gap-4">
        {filteredSales.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center h-32">
              <div className="text-center">
                <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">
                  {searchTerm ? 'Nenhuma venda encontrada' : 'Nenhuma venda realizada'}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredSales.map((sale) => (
            <Card key={sale.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="bg-primary/10 p-3 rounded-lg">
                      <ShoppingCart className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold text-lg">Venda #{sale.id}</h3>
                        <Badge variant="outline">
                          {paymentMethodLabels[sale.payment_method]}
                        </Badge>
                      </div>
                      <div className="space-y-1 text-sm text-gray-600">
                        <div className="flex items-center">
                          <User className="h-3 w-3 mr-2" />
                          {sale.client_name}
                        </div>
                        <div className="flex items-center">
                          <Calendar className="h-3 w-3 mr-2" />
                          {formatDate(sale.sale_date)}
                        </div>
                        <div className="flex items-center">
                          <Package className="h-3 w-3 mr-2" />
                          {sale.items?.length || 0} item(s)
                        </div>
                      </div>
                      {sale.notes && (
                        <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                          <strong>Observações:</strong> {sale.notes}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">
                      {formatCurrency(sale.total_amount)}
                    </div>
                    {sale.discount > 0 && (
                      <div className="text-sm text-gray-500">
                        Desconto: {formatCurrency(sale.discount)}
                      </div>
                    )}
                    <div className="flex space-x-2 mt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(sale)}
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleDelete(sale.id)}
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Cancelar
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Resumo de Vendas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{sales.length}</div>
              <div className="text-sm text-gray-600">Total de Vendas</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(sales.reduce((sum, sale) => sum + sale.total_amount, 0))}
              </div>
              <div className="text-sm text-gray-600">Receita Total</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {formatCurrency(sales.reduce((sum, sale) => sum + sale.total_amount, 0) / (sales.length || 1))}
              </div>
              <div className="text-sm text-gray-600">Ticket Médio</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {sales.filter(s => s.payment_method === 'pix').length}
              </div>
              <div className="text-sm text-gray-600">Vendas PIX</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

