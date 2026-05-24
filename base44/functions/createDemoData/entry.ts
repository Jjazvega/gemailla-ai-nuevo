import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    console.log('Starting demo data creation in Production database...');

    // Create demo company
    const company = await base44.asServiceRole.entities.Company.create({
      name: 'TechSolutions México S.A. de C.V. (Demo)',
      rfc: 'TSM200101ABC',
      industry: 'tecnología',
      address: 'Av. Reforma 123, CDMX',
      phone: '+52 55 1234 5678',
      email: 'contacto@techsolutions.mx',
      status: 'active',
      fiscal_regime: '601'
    });

    console.log('Company created:', company.id);
    const companyId = company.id;

    // Create CompanyMember for the current user FIRST (required for RLS)
    try {
      await base44.asServiceRole.entities.CompanyMember.create({
        company_id: companyId,
        user_email: user.email,
        user_name: user.full_name,
        role: 'director',
        status: 'active'
      });
      console.log('CompanyMember created for user:', user.email);
    } catch (memberError) {
      console.log('CompanyMember may already exist:', memberError.message);
    }

    // Create ONE transaction first to test
    const testTransaction = await base44.asServiceRole.entities.Transaction.create({
      company_id: companyId,
      type: 'ingreso',
      category: 'ventas',
      amount: 150000,
      currency: 'MXN',
      description: 'Venta de software empresarial',
      date: '2026-04-01',
      status: 'confirmed',
      payment_method: 'transferencia'
    });

    console.log('Test transaction created:', testTransaction.id);

    // Create remaining transactions
    const transactions = [
      { company_id: companyId, type: 'ingreso', category: 'servicios', amount: 45000, currency: 'MXN', description: 'Servicios de consultoría TI', date: '2026-04-05', status: 'confirmed', payment_method: 'transferencia' },
      { company_id: companyId, type: 'gasto', expense_type: 'fijo', category: 'nómina', amount: 85000, currency: 'MXN', description: 'Nómina quincenal - Abril', date: '2026-04-15', status: 'confirmed', payment_method: 'transferencia' },
      { company_id: companyId, type: 'gasto', expense_type: 'fijo', category: 'renta', amount: 18000, currency: 'MXN', description: 'Renta de oficinas', date: '2026-04-01', status: 'confirmed', payment_method: 'transferencia' },
      { company_id: companyId, type: 'gasto', expense_type: 'variable', category: 'marketing', amount: 12000, currency: 'MXN', description: 'Campaña Google Ads', date: '2026-04-10', status: 'confirmed', payment_method: 'tarjeta_credito' },
      { company_id: companyId, type: 'ingreso', category: 'ventas', amount: 220000, currency: 'MXN', description: 'Venta de licencias anuales', date: '2026-05-01', status: 'confirmed', payment_method: 'transferencia' },
      { company_id: companyId, type: 'gasto', expense_type: 'variable', category: 'tecnología', amount: 15600, currency: 'MXN', description: 'Servicios AWS y Azure', date: '2026-05-03', status: 'confirmed', payment_method: 'tarjeta_credito' }
    ];

    for (const t of transactions) {
      try {
        const created = await base44.asServiceRole.entities.Transaction.create(t);
        console.log('Transaction created:', created.id);
      } catch (err) {
        console.log('Transaction error (expected):', err.message);
      }
    }

    // Create Employees
    const employees = [
      { company_id: companyId, full_name: 'María González Ramírez', email: 'maria.gonzalez@empresademomx', phone: '+52 55 1111 2222', department: 'Desarrollo', position: 'Senior Developer', employment_type: 'tiempo_completo', status: 'activo', hire_date: '2024-03-15', base_salary: 45000 },
      { company_id: companyId, full_name: 'Carlos Hernández López', email: 'carlos.hernandez@empresademomx', phone: '+52 55 3333 4444', department: 'Ventas', position: 'Gerente Comercial', employment_type: 'tiempo_completo', status: 'activo', hire_date: '2023-08-01', base_salary: 38000 },
      { company_id: companyId, full_name: 'Ana Patricia Morales', email: 'ana.morales@empresademomx', phone: '+52 55 5555 6666', department: 'Administración', position: 'Contadora General', employment_type: 'tiempo_completo', status: 'activo', hire_date: '2022-01-10', base_salary: 42000 }
    ];

    for (const e of employees) {
      const created = await base44.asServiceRole.entities.Employee.create(e);
      console.log('Employee created:', created.id);
    }

    // Create CRM Clients
    const clients = [
      { company_id: companyId, name: 'Grupo Comercial Delta', email: 'contacto@deltacomercial.com', phone: '+52 81 1234 5678', rfc: 'GCD190515ABC', segment: 'premium', industry: 'comercio', assigned_to: 'Carlos Hernández', total_revenue: 450000, status: 'activo' },
      { company_id: companyId, name: 'Innovación Digital SA', email: 'admin@innovaciondigital.mx', phone: '+52 33 9876 5432', rfc: 'IDS200820XYZ', segment: 'recurrente', industry: 'tecnología', assigned_to: 'Carlos Hernández', total_revenue: 280000, status: 'activo' },
      { company_id: companyId, name: 'Distribuidora Central', email: 'contacto@districentral.com', rfc: 'DIC150420JKL', segment: 'premium', industry: 'comercio', assigned_to: 'Carlos Hernández', total_revenue: 680000, status: 'activo' }
    ];

    for (const c of clients) {
      const created = await base44.asServiceRole.entities.CRMClient.create(c);
      console.log('Client created:', created.id);
    }

    // Create CRM Deals
    const deals = [
      { company_id: companyId, client_name: 'Grupo Comercial Delta', title: 'Implementación ERP Empresarial', stage: 'negociacion', amount: 180000, probability: 75, expected_close: '2026-05-30', description: 'Implementación de sistema ERP completo', assigned_to: 'Carlos Hernández' },
      { company_id: companyId, client_name: 'Innovación Digital SA', title: 'Licencias de Software 2026', stage: 'propuesta', amount: 95000, probability: 60, expected_close: '2026-05-20', description: 'Renovación anual de licencias', assigned_to: 'Carlos Hernández' },
      { company_id: companyId, client_name: 'Distribuidora Central', title: 'Sistema de Gestión de Inventarios', stage: 'cerrado_ganado', amount: 220000, probability: 100, expected_close: '2026-04-15', description: 'Implementación de WMS', assigned_to: 'Carlos Hernández' }
    ];

    for (const d of deals) {
      const created = await base44.asServiceRole.entities.CRMDeal.create(d);
      console.log('Deal created:', created.id);
    }

    // Create Projects
    const projects = [
      { company_id: companyId, name: 'Desarrollo Plataforma E-commerce', description: 'Creación de plataforma e-commerce', status: 'en_curso', priority: 'alta', owner: 'María González', start_date: '2026-03-01', end_date: '2026-06-30', budget: 250000, spent: 125000, progress: 50, tags: ['desarrollo', 'e-commerce'] },
      { company_id: companyId, name: 'Migración a la Nube', description: 'Migración de infraestructura a AWS', status: 'en_curso', priority: 'critica', owner: 'María González', start_date: '2026-04-01', end_date: '2026-05-31', budget: 80000, spent: 45000, progress: 65, tags: ['infraestructura', 'cloud'] }
    ];

    for (const p of projects) {
      const created = await base44.asServiceRole.entities.Project.create(p);
      console.log('Project created:', created.id);
    }

    // Create KPIs
    const kpis = [
      { company_id: companyId, name: 'Ingresos Mensuales', category: 'financiero', target: 200000, current: 220000, unit: 'MXN', frequency: 'mensual', status: 'alcanzado', owner: 'Ana Patricia Morales' },
      { company_id: companyId, name: 'Margen de Utilidad', category: 'financiero', target: 35, current: 38, unit: '%', frequency: 'mensual', status: 'alcanzado', owner: 'Ana Patricia Morales' },
      { company_id: companyId, name: 'Tasa de Cierre de Ventas', category: 'comercial', target: 60, current: 55, unit: '%', frequency: 'mensual', status: 'en_curso', owner: 'Carlos Hernández' },
      { company_id: companyId, name: 'Satisfacción del Cliente', category: 'cliente', target: 90, current: 87, unit: '%', frequency: 'mensual', status: 'en_curso', owner: 'Carlos Hernández' },
      { company_id: companyId, name: 'Productividad del Equipo', category: 'talento', target: 85, current: 82, unit: '%', frequency: 'trimestral', status: 'en_curso', owner: 'María González' }
    ];

    for (const k of kpis) {
      const created = await base44.asServiceRole.entities.KPI.create(k);
      console.log('KPI created:', created.id);
    }

    // Create Project Tasks
    const projectTasks = [
      { project_id: projects[0].id, company_id: companyId, title: 'Diseño de arquitectura', description: 'Definir arquitectura del sistema', status: 'completado', priority: 'alta', assignee: 'María González', due_date: '2026-03-15', estimated_hours: 40, actual_hours: 38 },
      { project_id: projects[0].id, company_id: companyId, title: 'Desarrollo frontend', description: 'Implementación de interfaz de usuario', status: 'en_curso', priority: 'alta', assignee: 'María González', due_date: '2026-05-15', estimated_hours: 120, actual_hours: 65 },
      { project_id: projects[0].id, company_id: companyId, title: 'Integración de pagos', description: 'Conectar con Stripe y PayPal', status: 'pendiente', priority: 'media', assignee: 'María González', due_date: '2026-06-01', estimated_hours: 60, actual_hours: 0 },
      { project_id: projects[1].id, company_id: companyId, title: 'Evaluación de proveedores cloud', description: 'Comparar AWS, Azure y GCP', status: 'completado', priority: 'alta', assignee: 'María González', due_date: '2026-04-10', estimated_hours: 24, actual_hours: 20 },
      { project_id: projects[1].id, company_id: companyId, title: 'Migración de datos', description: 'Mover datos a la nube', status: 'en_curso', priority: 'critica', assignee: 'María González', due_date: '2026-05-20', estimated_hours: 80, actual_hours: 45 }
    ];

    for (const pt of projectTasks) {
      const created = await base44.asServiceRole.entities.ProjectTask.create(pt);
      console.log('Project task created:', created.id);
    }

    // Create CRM Interactions
    const interactions = [
      { company_id: companyId, client_id: (await base44.asServiceRole.entities.CRMClient.filter({ company_id: companyId, name: 'Grupo Comercial Delta' }))[0]?.id, type: 'reunion', date: '2026-04-28', summary: 'Reunión de seguimiento para implementación ERP', outcome: 'Cliente interesado en módulo adicional de CRM', user_email: user.email },
      { company_id: companyId, client_id: (await base44.asServiceRole.entities.CRMClient.filter({ company_id: companyId, name: 'Innovación Digital SA' }))[0]?.id, type: 'llamada', date: '2026-04-25', summary: 'Llamada de seguimiento para renovación de licencias', outcome: 'Enviar propuesta actualizada antes del 15 de mayo', user_email: user.email },
      { company_id: companyId, client_id: (await base44.asServiceRole.entities.CRMClient.filter({ company_id: companyId, name: 'Distribuidora Central' }))[0]?.id, type: 'email', date: '2026-04-20', summary: 'Envío de documentación del proyecto WMS', outcome: 'Cliente confirmó recepción y aprobación', user_email: user.email }
    ];

    for (const i of interactions) {
      if (i.client_id) {
        const created = await base44.asServiceRole.entities.CRMInteraction.create(i);
        console.log('CRM interaction created:', created.id);
      }
    }

    // Create Documents (metadata only, no actual files)
    const documents = [
      { company_id: companyId, title: 'Factura - Venta de Software Abril 2026', file_type: 'pdf', doc_type: 'factura', status: 'analyzed', rfc_emisor: 'TSM200101ABC', rfc_receptor: 'GCD190515ABC', subtotal: 150000, iva: 24000, total: 174000, currency: 'MXN', doc_date: '2026-04-01', ai_summary: 'Factura por venta de licencias de software empresarial', tags: ['venta', 'software'] },
      { company_id: companyId, title: 'Recibo de Nómina - Abril 2026', file_type: 'pdf', doc_type: 'nómina', status: 'analyzed', subtotal: 85000, iva: 0, total: 85000, currency: 'MXN', doc_date: '2026-04-15', ai_summary: 'Pago de nómina quincenal del personal', tags: ['nómina', 'gasto'] },
      { company_id: companyId, title: 'Estado de Cuenta - Banco Santander', file_type: 'pdf', doc_type: 'estado_cuenta', status: 'analyzed', doc_date: '2026-04-30', ai_summary: 'Estado de cuenta mensual de operaciones', tags: ['banco', 'financiero'] }
    ];

    for (const d of documents) {
      const created = await base44.asServiceRole.entities.Document.create(d);
      console.log('Document created:', created.id);
    }

    // Create Payroll Records
    const payrollRecords = [
      { company_id: companyId, employee_id: (await base44.asServiceRole.entities.Employee.filter({ company_id: companyId, full_name: 'María González Ramírez' }))[0]?.id, employee_name: 'María González Ramírez', period: '2026-04', period_type: 'mensual', base_salary: 45000, bonuses: 5000, overtime: 0, deductions_imss: 1800, deductions_isr: 6500, other_deductions: 500, net_pay: 41200, status: 'pagado', payment_date: '2026-04-30' },
      { company_id: companyId, employee_id: (await base44.asServiceRole.entities.Employee.filter({ company_id: companyId, full_name: 'Carlos Hernández López' }))[0]?.id, employee_name: 'Carlos Hernández López', period: '2026-04', period_type: 'mensual', base_salary: 38000, bonuses: 8000, overtime: 0, deductions_imss: 1520, deductions_isr: 5200, other_deductions: 400, net_pay: 38880, status: 'pagado', payment_date: '2026-04-30' },
      { company_id: companyId, employee_id: (await base44.asServiceRole.entities.Employee.filter({ company_id: companyId, full_name: 'Ana Patricia Morales' }))[0]?.id, employee_name: 'Ana Patricia Morales', period: '2026-04', period_type: 'mensual', base_salary: 42000, bonuses: 3000, overtime: 0, deductions_imss: 1680, deductions_isr: 5800, other_deductions: 450, net_pay: 37070, status: 'pagado', payment_date: '2026-04-30' }
    ];

    for (const p of payrollRecords) {
      if (p.employee_id) {
        const created = await base44.asServiceRole.entities.Payroll.create(p);
        console.log('Payroll record created:', created.id);
      }
    }

    // Create Performance Reviews
    const performanceReviews = [
      { company_id: companyId, employee_id: (await base44.asServiceRole.entities.Employee.filter({ company_id: companyId, full_name: 'María González Ramírez' }))[0]?.id, employee_name: 'María González Ramírez', reviewer: user.email, period: 'Q1 2026', review_date: '2026-04-05', score_productivity: 9, score_quality: 9, score_teamwork: 8, score_punctuality: 8, score_leadership: 9, strengths: 'Excelente liderazgo técnico y calidad de código', areas_improvement: 'Mejorar comunicación con equipo no técnico', goals_next_period: 'Mentorear a desarrolladores junior', overall_rating: 'excepcional', salary_adjustment: 8 },
      { company_id: companyId, employee_id: (await base44.asServiceRole.entities.Employee.filter({ company_id: companyId, full_name: 'Carlos Hernández López' }))[0]?.id, employee_name: 'Carlos Hernández López', reviewer: user.email, period: 'Q1 2026', review_date: '2026-04-05', score_productivity: 8, score_quality: 8, score_teamwork: 9, score_punctuality: 7, score_leadership: 8, strengths: 'Excelentes relaciones con clientes', areas_improvement: 'Mejorar seguimiento de documentación', goals_next_period: 'Superar meta de ventas en 15%', overall_rating: 'bueno', salary_adjustment: 5 }
    ];

    for (const pr of performanceReviews) {
      if (pr.employee_id) {
        const created = await base44.asServiceRole.entities.PerformanceReview.create(pr);
        console.log('Performance review created:', created.id);
      }
    }

    return Response.json({ 
      success: true, 
      message: 'Datos demo creados exitosamente. Empresa: TechSolutions México (Demo)',
      companyId: companyId
    });
  } catch (error) {
    console.error('Error creating demo data:', error);
    return Response.json({ error: error.message, stack: error.stack }, { status: 500 });
  }
});