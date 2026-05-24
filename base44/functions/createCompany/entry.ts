import { createClientFromRequest } from 'npm:@base44/sdk@0.8.28';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user?.email) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await req.json();
    if (!data?.name) {
      return Response.json({ error: 'El nombre de la empresa es requerido' }, { status: 400 });
    }

    const company = await base44.asServiceRole.entities.Company.create(data);

    await base44.asServiceRole.entities.CompanyMember.create({
      company_id: company.id,
      user_email: user.email,
      user_name: user.full_name || '',
      role: 'director',
      status: 'active'
    });

    return Response.json(company);
  } catch (error) {
    console.error('Error creating company:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});