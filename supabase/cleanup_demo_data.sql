-- Optional ONE-TIME cleanup for the sample/demo account data shown during development.
-- Run ONLY if this database contains only the sample data.
-- This script targets known sample names from the demo screens and related records.

begin;
create temporary table demo_customers on commit drop as
select id,user_id from public.customers where name in (
  'محمد العتيبي','فاطمة الزهراني','خالد الدوسري','نورة السبيعي','تركي الشمري','سارة القحطاني','منيرة العزي','عبدالله الجبري','سعيد المطيري'
);

delete from public.job_photos where appointment_id in (select id from public.appointments where customer_id in (select id from demo_customers));
delete from public.reminders where customer_id in (select id from demo_customers);
delete from public.messages_log where customer_id in (select id from demo_customers);
delete from public.reviews where customer_id in (select id from demo_customers);
delete from public.invoice_items where invoice_id in (select id from public.invoices where customer_id in (select id from demo_customers));
delete from public.payments where invoice_id in (select id from public.invoices where customer_id in (select id from demo_customers));
delete from public.invoice_deliveries where invoice_id in (select id from public.invoices where customer_id in (select id from demo_customers));
delete from public.invoices where customer_id in (select id from demo_customers);
delete from public.estimates where customer_id in (select id from demo_customers);
delete from public.appointments where customer_id in (select id from demo_customers);
delete from public.customers where id in (select id from demo_customers);
commit;
