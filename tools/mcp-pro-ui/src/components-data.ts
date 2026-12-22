export interface ComponentInfo {
  name: string
  importName: string
  category: 'data' | 'form' | 'layout' | 'overlay' | 'feedback' | 'display' | 'theme'
  description: string
  useCases: string[]
  props: PropInfo[]
  example: string
  notes?: string
}

export interface PropInfo {
  name: string
  type: string
  required: boolean
  default?: string
  description: string
}

export const COMPONENTS: ComponentInfo[] = [
  // ─── DATA ────────────────────────────────────────────────────────────────
  {
    name: 'ProTable',
    importName: 'ProTable',
    category: 'data',
    description:
      'Advanced data table with server-side pagination, sorting, filtering, column toggling, column pinning, row selection, bulk actions, and expandable rows. Supports both server-side (request) and client-side (dataSource) modes.',
    useCases: [
      'admin data table',
      'CRUD list page',
      'data grid with pagination',
      'table with search/filter',
      'bulk actions table',
      'server-side pagination',
    ],
    props: [
      { name: 'columns', type: 'ProColumnType<T>[]', required: true, description: 'Column definitions' },
      { name: 'request', type: '(params: QueryParams) => Promise<RequestResult<T>>', required: false, description: 'Server-side data fetcher. Mutually exclusive with dataSource. Held in a ref — replacing the function does not refetch, pass external filters via params.' },
      { name: 'params', type: 'Record<string, unknown>', required: false, description: 'External filters owned by the page (search box, tabs, URL query). Merged into the request argument and refetches on change, resetting to page 1. Compared by value, so an inline object literal is safe.' },
      { name: 'refreshToken', type: 'string | number', required: false, description: 'Change it to refetch the current page without resetting to page 1 — for reloading after a mutation, a poll tick, or a cache invalidation. Compared with Object.is, so pass a primitive.' },
      { name: 'dataSource', type: 'T[]', required: false, description: 'Client-side static data. Mutually exclusive with request.' },
      { name: 'rowKey', type: 'keyof T | ((record: T) => string)', required: true, description: 'Unique key for each row' },
      { name: 'headerTitle', type: 'string', required: false, description: 'Table header title' },
      { name: 'toolBarRender', type: '() => ReactNode[]', required: false, description: 'Render extra buttons in the toolbar' },
      { name: 'search', type: 'boolean', required: false, default: 'true', description: 'Set false to hide search form' },
      { name: 'loading', type: 'boolean', required: false, description: 'Override loading state' },
      { name: 'pagination', type: '{ defaultPageSize?: number; defaultCurrent?: number; pageSizeOptions?: number[]; onChange?: (page: number, pageSize: number) => void }', required: false, description: 'Pagination config. defaultCurrent (1-based) is the page to open on, read once on mount; onChange fires on user paging only, never on mount — pair them to persist paging to the URL' },
      { name: 'rowSelection', type: '{ onChange?: (keys: string[], rows: T[]) => void; selectedRowKeys?: string[]; preserveSelectedRowKeys?: boolean }', required: false, description: 'Enable row-selection checkboxes. Required for bulkActions to appear. Pass selectedRowKeys for controlled selection (update via onChange). Set preserveSelectedRowKeys to keep selection across page changes in server mode.' },
      { name: 'bulkActions', type: 'BulkActionDef<T>[]', required: false, description: 'Actions shown when rows are selected. Requires rowSelection to be set.' },
      { name: 'expandedRowRender', type: '(record: T) => ReactNode', required: false, description: 'Render content below expanded row' },
      { name: 'rowClassName', type: '(record: T, index: number) => string', required: false, description: 'Add CSS classes to rows conditionally' },
      { name: 'onRow', type: '(record: T, index: number) => { onClick?; onDoubleClick?; onContextMenu? }', required: false, description: 'Row event handlers' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'sm'", description: 'Table density size' },
      { name: 'persistColumnVisibility', type: 'boolean | string', required: false, default: 'true', description: 'Persist show/hide column state to localStorage. true = auto-derived key; string = explicit key; false = disabled' },
      { name: 'sticky', type: "boolean | { offsetTop?: number; maxHeight?: number | string; windowScroll?: boolean }", required: false, default: 'false', description: 'Make the table header sticky. true = stick to page scroll (top:0, no horizontal scroll); { offsetTop } = stick with a top offset for a fixed navbar; { maxHeight } = scroll inside a height-limited box (number px, CSS string, or the string "fit" to fill the viewport) with horizontal scroll restored; { windowScroll: true, offsetTop? } = stick to window scroll while keeping horizontal scroll.' },
      { name: 'locale', type: 'string', required: false, default: "'vi-VN'", description: "BCP-47 locale tag used to format date and number/money columns. Defaults to 'vi-VN'; set it to match your audience (e.g. 'en-US') instead of writing a custom render per column." },
      { name: 'currency', type: 'string', required: false, default: "'VND'", description: "ISO-4217 currency code used by valueType: 'money'. Defaults to 'VND'. Pair with locale to control both the currency and its formatting." },
      { name: 'actionRef', type: 'React.Ref<ProTableActions>', required: false, description: 'Imperative handle for programmatic table control. Use with useRef<ProTableActions>(null). Provides reload() (re-fetch current page), reloadAndReset() (re-fetch from page 1), reset() (clear search form and re-fetch), clearSelected() (clear row selection).' },
      { name: 'defaultSort', type: '{ field: string; order: "asc" | "desc" }', required: false, description: 'Initial sort state applied on mount. For controlled sorting, combine with onSortChange to persist/restore sort state.' },
      { name: 'onSortChange', type: '(sort: SortState | undefined) => void', required: false, description: 'Called when the user changes the sort order. Receives the new sort state, or undefined when sorting is cleared.' },
      { name: 'emptyText', type: 'ReactNode', required: false, description: 'Custom empty state content. Replaces the default "No data" message. Can be a string or any ReactNode.' },
    ],
    example: `import { useRef } from 'react'
import { ProTable, Button } from '@dangbt/pro-ui'
import type { ProColumnType, ProTableActions } from '@dangbt/pro-ui'

interface User {
  id: string
  name: string
  email: string
  status: 'active' | 'inactive'
  createdAt: string
}

const columns: ProColumnType<User>[] = [
  { title: 'Name', dataIndex: 'name', sortable: true, pinnable: true, disableHiding: true, ellipsis: true },
  { title: 'Email', dataIndex: 'email', ellipsis: true },
  {
    title: 'Status',
    dataIndex: 'status',
    valueType: 'select',
    valueEnum: {
      active: { text: 'Active', color: 'success' },
      inactive: { text: 'Inactive', color: 'default' },
    },
    tooltip: 'User account status',
  },
  { title: 'Created', dataIndex: 'createdAt', valueType: 'date', sortable: true, hideInSearch: true },
  {
    title: 'Actions', key: 'actions', hideInSearch: true,
    render: (_val, record) => <Button size="sm" variant="ghost">Edit</Button>,
  },
]

// ── Server-side mode with actionRef, sort, filter ──
export function UsersPage() {
  const actionRef = useRef<ProTableActions>(null)

  const handleDelete = async (id: string) => {
    await fetch(\`/api/users/\${id}\`, { method: 'DELETE' })
    actionRef.current?.reload() // reload current page preserving sort/filter
  }

  return (
    <ProTable<User>
      headerTitle="Users"
      columns={columns}
      rowKey="id"
      actionRef={actionRef}
      defaultSort={{ field: 'createdAt', order: 'desc' }}
      onSortChange={(sort) => console.log('sort changed:', sort)}
      request={async ({ current, pageSize, sort, order, ...filters }) => {
        const params = new URLSearchParams({
          page: String(current),
          limit: String(pageSize),
          ...(sort ? { sort, order: order ?? 'asc' } : {}),
          ...Object.fromEntries(
            Object.entries(filters).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])
          ),
        })
        const res = await fetch(\`/api/users?\${params}\`)
        const data = await res.json()
        return { data: data.items, total: data.total, success: true }
      }}
      search={true}
      pagination={{ defaultPageSize: 10, pageSizeOptions: [10, 20, 50] }}
      toolBarRender={() => [
        <Button key="reload" variant="secondary" onPress={() => actionRef.current?.reload()}>Reload</Button>,
        <Button key="reset" variant="ghost" onPress={() => actionRef.current?.reset()}>Reset</Button>,
        <Button key="add" variant="primary">+ Add User</Button>,
      ]}
      rowSelection={{
        onChange: (keys, rows) => console.log('selected:', keys),
        preserveSelectedRowKeys: true,
      }}
      bulkActions={[
        { label: 'Delete selected', danger: true, onClick: (keys) => console.log('delete', keys) },
      ]}
      emptyText="No users found. Try adjusting your search filters."
    />
  )
}`,
    notes:
      'ProColumnType props: title, dataIndex, key, valueType ("text"|"number"|"date"|"dateRange"|"select"|"money"|"custom"), valueEnum (Record<string, string | {text, color}>), hideInSearch, hideInTable, disableHiding, pinnable, fixed ("left"|"right" — pin by default, e.g. fixed: "right" on the actions column), actions(record, index) => RowActionDef[] (the standard action column: icon buttons with tooltip, overflow into a "⋯" menu past actionsMaxInline slots, default 3; RowActionDef = {key, label, icon, onPress, danger?, disabled?, hidden?}; prefer it over text buttons in render; RowActions is also exported for custom cells), render(value, record, index), sortable, width, align, ellipsis (truncate with native title tooltip), tooltip (ReactNode shown next to column header). The search form is auto-generated from columns with valueType; set hideInSearch on columns that should not appear in the form. Set search={false} on ProTable to hide the form entirely. Use actionRef for programmatic control: actionRef.current.reload() re-fetches the current page, reloadAndReset() resets to page 1, reset() clears the search form, clearSelected() clears row selection. refreshToken is an alternative for reload-only (bump it after a mutation). The toolbar includes a built-in refresh button in server mode. Column visibility is persisted to localStorage by default (persistColumnVisibility).',
  },

  // ─── FORM ─────────────────────────────────────────────────────────────────
  {
    name: 'ProForm',
    importName: 'ProForm, ProFormRow, ProFormInput, ProFormTextarea, ProFormNumberField, ProFormSelect, ProFormAsyncSelect, ProFormComboBox, ProFormRadioGroup, ProFormCheckbox, ProFormSwitch, ProFormDatePicker, ProFormDateRangePicker, ProFormCheckboxGroup, ProFormSlider, ProFormTokenField, ProFormList, ProFormDependency',
    category: 'form',
    description:
      'Form builder with optional Zod validation, grid layout, and 17 field components. Uses react-hook-form under the hood. Supports async defaultValues, formRef for programmatic control, submitter customisation, and field dependency.',
    useCases: [
      'create/edit form',
      'settings form',
      'login form',
      'form with validation',
      'multi-column form layout',
      'async edit form',
      'dynamic form with dependencies',
      'repeatable list form',
    ],
    props: [
      { name: 'schema', type: 'ZodSchema', required: false, description: 'Zod schema for validation. Optional — omit for no validation.' },
      { name: 'onFinish', type: '(values: T) => void | Promise<void>', required: true, description: 'Called with validated values on successful submit' },
      { name: 'onFinishFailed', type: '(errors: FieldErrors<T>) => void', required: false, description: 'Called when validation fails' },
      { name: 'defaultValues', type: 'DefaultValues<T>', required: false, description: 'Initial form values. Can be undefined initially and set later (async load) — the form resets to the new values when they arrive.' },
      { name: 'onValuesChange', type: '(changed: Partial<T>, allValues: T) => void', required: false, description: 'Called when any field value changes' },
      { name: 'onReset', type: '() => void', required: false, description: 'Called when form is reset' },
      { name: 'layout', type: "'vertical' | 'horizontal'", required: false, default: "'vertical'", description: 'Label placement: vertical (labels above) or horizontal (labels beside)' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Size for all form fields' },
      { name: 'submitText', type: 'string', required: false, default: "'Submit'", description: 'Submit button label' },
      { name: 'submitClassName', type: 'string', required: false, description: 'CSS class for the submit button' },
      { name: 'showReset', type: 'boolean', required: false, default: 'false', description: 'Show a reset button' },
      { name: 'resetText', type: 'string', required: false, default: "'Reset'", description: 'Reset button label' },
      { name: 'submitter', type: 'false | { submitText?; resetText?; showReset?; render?: (props: SubmitterProps) => ReactNode }', required: false, description: 'Submitter config. Pass false to hide submit/reset buttons entirely. Use render for fully custom buttons.' },
      { name: 'resetOnDefaultValuesChange', type: 'boolean', required: false, default: 'false', description: 'Reset form even when dirty if defaultValues change' },
      { name: 'formRef', type: 'Ref<ProFormRef<T>>', required: false, description: 'Ref for programmatic access: getFormInstance(), reset(), submit(), getValues(), setValue()' },
      { name: 'children', type: 'ReactNode', required: true, description: 'Form field components' },
      { name: 'className', type: 'string', required: false, description: 'CSS class for the form element' },
    ],
    example: `import { z } from 'zod'
import { useRef, useState, useEffect } from 'react'
import {
  ProForm, ProFormRow, ProFormInput, ProFormSelect,
  ProFormDatePicker, ProFormSlider, ProFormCheckboxGroup,
  ProFormList, ProFormDependency, ProFormTokenField,
  ProFormNumberField,
} from '@dangbt/pro-ui'
import type { ProFormRef } from '@dangbt/pro-ui'

const schema = z.object({
  name: z.string().min(1, 'Required'),
  email: z.string().email(),
  role: z.enum(['admin', 'user', 'viewer']),
  joinDate: z.string().optional(),
  permissions: z.array(z.string()).optional(),
  priority: z.number().min(0).max(10).optional(),
  tags: z.array(z.string()).optional(),
})

type FormValues = z.infer<typeof schema>

// ── Basic form ──
export function CreateUserForm() {
  return (
    <ProForm<FormValues>
      schema={schema}
      onFinish={async (values) => {
        await fetch('/api/users', { method: 'POST', body: JSON.stringify(values) })
      }}
      defaultValues={{ role: 'user' }}
      submitText="Create User"
      showReset
    >
      <ProFormRow>
        <ProFormInput name="name" label="Full Name" required />
        <ProFormInput name="email" label="Email" type="email" required />
      </ProFormRow>
      <ProFormRow>
        <ProFormSelect name="role" label="Role" options={[
          { value: 'admin', label: 'Admin' },
          { value: 'user', label: 'User' },
          { value: 'viewer', label: 'Viewer' },
        ]} />
        <ProFormDatePicker name="joinDate" label="Join Date" />
      </ProFormRow>
      <ProFormSlider name="priority" label="Priority" min={0} max={10} step={1} />
      <ProFormCheckboxGroup name="permissions" label="Permissions" options={[
        { value: 'read', label: 'Read' },
        { value: 'write', label: 'Write' },
        { value: 'delete', label: 'Delete' },
      ]} />
      <ProFormTokenField name="tags" label="Tags" placeholder="Type and press Enter" />
    </ProForm>
  )
}

// ── Edit form with async defaultValues + formRef ──
export function EditUserForm({ userId }: { userId: string }) {
  const formRef = useRef<ProFormRef<FormValues>>(null)
  const [defaults, setDefaults] = useState<FormValues | undefined>()

  useEffect(() => {
    fetch(\`/api/users/\${userId}\`).then(r => r.json()).then(setDefaults)
  }, [userId])

  return (
    <ProForm<FormValues>
      schema={schema}
      formRef={formRef}
      defaultValues={defaults}
      onFinish={async (values) => {
        await fetch(\`/api/users/\${userId}\`, { method: 'PUT', body: JSON.stringify(values) })
      }}
      submitText="Save Changes"
    >
      <ProFormInput name="name" label="Name" required />
      <ProFormInput name="email" label="Email" type="email" required />
      <ProFormSelect name="role" label="Role" options={[
        { value: 'admin', label: 'Admin' },
        { value: 'user', label: 'User' },
        { value: 'viewer', label: 'Viewer' },
      ]} />

      {/* Conditional field: show permissions only for admin */}
      <ProFormDependency name={['role']}>
        {({ role }) => role === 'admin' && (
          <ProFormCheckboxGroup name="permissions" label="Admin Permissions" options={[
            { value: 'manage_users', label: 'Manage Users' },
            { value: 'manage_billing', label: 'Manage Billing' },
          ]} />
        )}
      </ProFormDependency>
    </ProForm>
  )
}

// ── ProFormList: repeatable field group ──
export function OrderForm() {
  return (
    <ProForm
      onFinish={(values) => console.log(values)}
      submitText="Place Order"
    >
      <ProFormList name="items" label="Order Items" min={1} max={5} addText="+ Add Item">
        {(field, index, { remove }) => (
          <ProFormRow>
            <ProFormInput name={\`\${field}.product\`} label={\`Item \${index + 1}\`} required />
            <div className="flex gap-2 items-end">
              <ProFormNumberField name={\`\${field}.quantity\`} label="Qty" min={1} />
              <button type="button" onClick={remove} className="text-danger text-sm mb-2">Remove</button>
            </div>
          </ProFormRow>
        )}
      </ProFormList>
    </ProForm>
  )
}`,
    notes:
      'Field components: ProFormInput, ProFormTextarea, ProFormNumberField, ProFormSelect, ProFormAsyncSelect, ProFormComboBox, ProFormRadioGroup, ProFormCheckbox, ProFormSwitch, ProFormDatePicker, ProFormDateRangePicker, ProFormCheckboxGroup, ProFormSlider, ProFormTokenField. All accept name, label, required, description, placeholder, size, isDisabled. Use ProFormRow for side-by-side fields. ProFormList renders repeatable field groups with add/remove. ProFormDependency watches fields and conditionally renders children. The formRef provides: getFormInstance() (react-hook-form methods), reset(), submit(), getValues(), setValue(name, value).',
  },

  // ─── LAYOUT ───────────────────────────────────────────────────────────────
  {
    name: 'Layout',
    importName: 'Layout',
    category: 'layout',
    description:
      'Compound app shell with collapsible sidebar navigation (Layout.Sider + Layout.Nav) or horizontal top navigation (Layout.TopNav), header, content and footer slots. Handles responsive mobile drawer automatically.',
    useCases: [
      'admin app shell',
      'dashboard layout',
      'sidebar navigation',
      'app with header and sidebar',
      'top navigation bar',
    ],
    props: [
      { name: 'children', type: 'ReactNode', required: true, description: 'Layout.Sider + Layout.Body, or Layout.TopNav + Layout.Content' },
      { name: 'Layout.Sider', type: 'component', required: false, description: 'Collapsible sidebar' },
      { name: 'Layout.Body', type: 'component', required: false, description: 'Main content area right of the sidebar' },
      { name: 'Layout.Header', type: 'component', required: false, description: 'Top bar inside the body' },
      { name: 'Layout.Content', type: 'component', required: false, description: 'Scrollable content area' },
      { name: 'Layout.Footer', type: 'component', required: false, description: 'Bottom bar' },
      { name: 'Layout.Nav', type: 'component', required: false, description: 'Navigation container in the sidebar' },
      { name: 'Layout.Nav.Group', type: 'component', required: false, description: 'Labeled group of nav items' },
      { name: 'Layout.Nav.Item', type: 'component', required: false, description: 'Sidebar nav item — props: icon (required), label, active?, onClick?, badge?' },
      { name: 'Layout.TopNav', type: 'component', required: false, description: 'Horizontal nav bar — variant: pill | line | bold' },
      { name: 'Layout.TopNav.Brand', type: 'component', required: false, description: 'Left brand/logo slot' },
      { name: 'Layout.TopNav.Menu', type: 'component', required: false, description: 'Navigation items container' },
      { name: 'Layout.TopNav.Item', type: 'component', required: false, description: 'Top nav item — props: label, icon?, active?, onClick?, items? (dropdown), badge?' },
      { name: 'Layout.TopNav.Actions', type: 'component', required: false, description: 'Right-side actions slot' },
      { name: 'Layout.TopNav.Sub', type: 'component', required: false, description: 'Secondary nav bar below the main nav' },
      { name: 'Layout.TopNav.Sub.Item', type: 'component', required: false, description: 'Sub nav item — props: label, active?, onClick?, icon?, badge?' },
    ],
    example: `import { Layout } from '@dangbt/pro-ui'
import { LayoutDashboard, Users, Settings } from 'lucide-react'

export function App() {
  return (
    <Layout>
      <Layout.Sider>
        <Layout.Nav>
          <Layout.Nav.Group label="Main">
            <Layout.Nav.Item icon={<LayoutDashboard size={16} />} label="Dashboard" onClick={() => navigate('/')} />
            <Layout.Nav.Item icon={<Users size={16} />} label="Users" active onClick={() => navigate('/users')} />
          </Layout.Nav.Group>
          <Layout.Nav.Group label="Account">
            <Layout.Nav.Item icon={<Settings size={16} />} label="Settings" onClick={() => navigate('/settings')} />
          </Layout.Nav.Group>
        </Layout.Nav>
      </Layout.Sider>
      <Layout.Body>
        <Layout.Header>{/* header content */}</Layout.Header>
        <Layout.Content>{/* page content here */}</Layout.Content>
      </Layout.Body>
    </Layout>
  )
}`,
    notes:
      'Nav items take label + onClick (wire your router there) — there is no href prop. TopNav.Item renders a dropdown when items is passed: { label, onClick?, icon?, danger?, divider? }[].',
  },

  // ─── OVERLAY ──────────────────────────────────────────────────────────────
  {
    name: 'Modal',
    importName: 'Modal, ConfirmModal',
    category: 'overlay',
    description: 'Accessible modal dialog with focus trap, backdrop, and animation. Self-managed via triggerElement, or controlled via isOpen/onOpenChange.',
    useCases: ['confirmation dialog', 'create/edit modal', 'detail view modal'],
    props: [
      { name: 'title', type: 'string', required: false, description: 'Modal header title' },
      { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl' | 'full'", required: false, default: "'md'", description: 'Modal width' },
      { name: 'footer', type: 'ReactNode | ((props: { close: () => void }) => ReactNode)', required: false, description: 'Modal footer content' },
      { name: 'children', type: 'ReactNode | ((props: { close: () => void }) => ReactNode)', required: true, description: 'Modal body content' },
      { name: 'triggerElement', type: 'ReactNode', required: false, description: 'Element that opens the modal (uncontrolled mode). Omit and use isOpen/onOpenChange for controlled mode.' },
      { name: 'isOpen', type: 'boolean', required: false, description: 'Controlled open state' },
      { name: 'onOpenChange', type: '(isOpen: boolean) => void', required: false, description: 'Called when the modal opens or closes' },
    ],
    example: `import { Modal, Button } from '@dangbt/pro-ui'

export function DeleteConfirm() {
  return (
    <Modal
      title="Confirm Delete"
      triggerElement={<Button variant="danger">Delete</Button>}
      footer={({ close }) => (
        <div className="flex gap-2 justify-end">
          <Button variant="ghost" onPress={close}>Cancel</Button>
          <Button variant="danger" onPress={() => { handleDelete(); close() }}>Delete</Button>
        </div>
      )}
    >
      Are you sure you want to delete this item? This action cannot be undone.
    </Modal>
  )
}`,
    notes:
      'There is no ModalTrigger export. Use triggerElement for uncontrolled mode, or isOpen/onOpenChange for controlled mode. ConfirmModal is a convenience wrapper for confirm dialogs.',
  },

  {
    name: 'Drawer',
    importName: 'Drawer',
    category: 'overlay',
    description: 'Slide-in panel from left, right, or bottom. Ideal for filter panels, mobile nav, detail views.',
    useCases: ['filter panel', 'mobile navigation', 'detail side panel', 'slide-in form'],
    props: [
      { name: 'placement', type: "'left' | 'right' | 'bottom'", required: false, default: "'right'", description: 'Which edge to slide from' },
      { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl' | 'full'", required: false, default: "'md'", description: 'Drawer width/height' },
      { name: 'title', type: 'string', required: false, description: 'Drawer header title' },
      { name: 'withOverlay', type: 'boolean', required: false, default: 'true', description: 'Show backdrop overlay' },
      { name: 'children', type: 'ReactNode', required: true, description: 'Drawer body content' },
    ],
    example: `import { Drawer, Button } from '@dangbt/pro-ui'
import { DialogTrigger } from 'react-aria-components'

export function FilterDrawer() {
  return (
    <DialogTrigger>
      <Button variant="secondary">Filters</Button>
      <Drawer title="Filter Options" placement="right">
        {/* filter form content */}
      </Drawer>
    </DialogTrigger>
  )
}`,
  },

  {
    name: 'Sheet',
    importName: 'Sheet',
    category: 'overlay',
    description:
      'Swipeable overlay that slides in from an edge (bottom sheet, side drawer, top banner, or centered). Wraps React Aria Sheet (react-aria-components >= 1.22). Supports snap points and swipe-to-dismiss. Self-managed via triggerElement, or controlled via isOpen/onOpenChange.',
    useCases: ['mobile bottom sheet', 'swipeable drawer', 'side panel with swipe to close', 'action sheet', 'filter sheet'],
    props: [
      { name: 'title', type: 'string', required: false, description: 'Header title. When omitted, set aria-label for accessibility.' },
      { name: 'children', type: 'ReactNode | ((props: { close: () => void }) => ReactNode)', required: true, description: 'Sheet body. Function form receives close().' },
      { name: 'footer', type: 'ReactNode | ((props: { close: () => void }) => ReactNode)', required: false, description: 'Footer content. Function form receives close().' },
      { name: 'position', type: "'bottom' | 'top' | 'left' | 'right' | 'start' | 'end' | 'center'", required: false, default: "'bottom'", description: 'Edge the sheet slides in from (start/end mirror in RTL)' },
      { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl' | 'full'", required: false, default: "'md'", description: 'Width (left/right/start/end/center) or max-height (bottom/top)' },
      { name: 'withBackdrop', type: 'boolean', required: false, default: 'true', description: 'Show the dimmed backdrop' },
      { name: 'showHandle', type: 'boolean', required: false, description: 'Show drag handle bar (default true for bottom/top)' },
      { name: 'snapPoints', type: '(number | string)[]', required: false, description: 'Snap points the sheet stops at (pixels, or percentages of sheet size). Opens at the first snap point.' },
      { name: 'swipeDirection', type: "'bottom' | 'top' | 'vertical' | 'left' | 'right' | 'start' | 'end' | 'horizontal'", required: false, description: 'Direction the sheet can be swiped. Defaults to the direction of position.' },
      { name: 'preventDismissal', type: 'boolean', required: false, default: 'false', description: 'Prevent closing by swipe, Escape, or outside interaction' },
      { name: 'isOpen', type: 'boolean', required: false, description: 'Controlled open state (when no triggerElement)' },
      { name: 'defaultOpen', type: 'boolean', required: false, description: 'Uncontrolled initial open state' },
      { name: 'onOpenChange', type: '(isOpen: boolean) => void', required: false, description: 'Called when open state changes' },
      { name: 'triggerElement', type: 'ReactNode', required: false, description: 'Trigger element; Sheet then manages its own open state via SheetTrigger' },
      { name: 'aria-label', type: 'string', required: false, default: "'Sheet'", description: 'Accessible name used when there is no title' },
      { name: 'className', type: 'string', required: false, description: 'Extra classes for the sheet panel' },
    ],
    example: `import { Sheet, Button } from '@dangbt/pro-ui'

// Bottom sheet with snap points (swipe up to expand, down to dismiss)
export function FilterSheet() {
  return (
    <Sheet
      title="Filters"
      position="bottom"
      snapPoints={['50%', '100%']}
      triggerElement={<Button variant="secondary">Open filters</Button>}
      footer={({ close }) => <Button onPress={close}>Apply</Button>}
    >
      {/* filter form content */}
    </Sheet>
  )
}

// Drawer swiped from the left
export function NavSheet() {
  return (
    <Sheet
      title="Menu"
      position="left"
      size="sm"
      triggerElement={<Button variant="ghost">Menu</Button>}
    >
      {/* navigation links */}
    </Sheet>
  )
}`,
    notes:
      'Requires react-aria-components >= 1.22.0. Controlled usage: <Sheet isOpen={open} onOpenChange={setOpen} title="...">. For non-swipeable slide-in panels use Drawer.',
  },

  {
    name: 'Popover',
    importName: 'Popover',
    category: 'overlay',
    description: 'Floating popover panel anchored to a trigger element. Renders its own DialogTrigger — pass the trigger via triggerElement. Good for contextual menus and info panels.',
    useCases: ['context menu', 'info popover', 'floating panel'],
    props: [
      { name: 'triggerElement', type: 'ReactNode', required: true, description: 'Element that opens the popover' },
      { name: 'children', type: 'ReactNode', required: true, description: 'Popover content' },
      { name: 'placement', type: 'Placement', required: false, default: "'bottom'", description: 'Placement relative to trigger' },
      { name: 'showArrow', type: 'boolean', required: false, default: 'false', description: 'Show arrow pointing to trigger' },
    ],
    example: `import { Popover, Button } from '@dangbt/pro-ui'

export function InfoPopover() {
  return (
    <Popover triggerElement={<Button variant="ghost" size="sm">ⓘ Info</Button>}>
      <p className="text-sm">This is additional context information.</p>
    </Popover>
  )
}`,
  },

  {
    name: 'Toast',
    importName: 'ToastProvider, toast',
    category: 'feedback',
    description: 'Global toast notifications. Mount ToastProvider once at app root, call toast() anywhere.',
    useCases: ['success notification', 'error message', 'action confirmation', 'system alert'],
    props: [
      { name: 'position', type: "'top-left' | 'top-right' | 'top-center' | 'bottom-left' | 'bottom-right' | 'bottom-center'", required: false, default: "'bottom-right'", description: 'Toast position on screen' },
    ],
    example: `// 1. Mount provider once (e.g. in App.tsx)
import { ToastProvider, toast } from '@dangbt/pro-ui'

export function App() {
  return (
    <>
      <ToastProvider />
      {/* rest of app */}
    </>
  )
}

// 2. Call from anywhere
toast.success('User created successfully!')
toast.error('Something went wrong.')
toast.warning('Please review your input.')
toast.info('New version available.')

// With options:
toast.success('Saved!', { duration: 5000 })`,
    notes:
      'SSR-safe: on the server and the first client render ToastProvider outputs nothing, then mounts its portal after hydration, so SSR frameworks (Next.js, React Router, Hydrogen) hydrate without a mismatch (no React error #418/#423). Toasts fired before the provider mounts are queued and shown once it mounts. No app-side mount-gating wrapper is needed.',
  },

  // ─── THEME ────────────────────────────────────────────────────────────────
  {
    name: 'ThemeProvider',
    importName: 'ThemeProvider, useTheme',
    category: 'theme',
    description:
      'Context provider for light/dark/system theme. Persists to localStorage, listens to system preference. Toggle class .dark on <html> element.',
    useCases: ['dark mode', 'light/dark toggle', 'theme switching', 'system theme'],
    props: [
      { name: 'defaultTheme', type: "'light' | 'dark' | 'system'", required: false, default: "'system'", description: 'Initial theme if nothing in localStorage' },
      { name: 'storageKey', type: 'string', required: false, default: "'pro-ui-theme'", description: 'localStorage key for persistence' },
      { name: 'children', type: 'ReactNode', required: true, description: 'App content' },
    ],
    example: `// 1. Wrap app (e.g. main.tsx)
import { ThemeProvider } from '@dangbt/pro-ui'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <ThemeProvider defaultTheme="system">
    <App />
  </ThemeProvider>
)

// 2. Use in any component
import { useTheme } from '@dangbt/pro-ui'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  return (
    <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
    </button>
  )
}`,
    notes:
      "SSR-safe: the server and the first client render both use `defaultTheme` (and `'light'` for `resolvedTheme`); the provider syncs to the stored/system theme after mount, so hydration never mismatches (no React error #418/#423). To apply the persisted theme class to <html> before hydration and avoid a flash, inject the inline script from `getThemeInitScript(storageKey?)` in your document <head>: `<script dangerouslySetInnerHTML={{ __html: getThemeInitScript() }} />`.",
  },

  // ─── DISPLAY ──────────────────────────────────────────────────────────────
  {
    name: 'Statistic',
    importName: 'Statistic',
    category: 'display',
    description: 'KPI card showing a metric value with optional trend indicator (up/down/neutral), prefix, suffix, and formatter.',
    useCases: ['KPI card', 'metric display', 'dashboard stat', 'trend indicator'],
    props: [
      { name: 'title', type: 'ReactNode', required: true, description: 'Metric label' },
      { name: 'value', type: 'ReactNode', required: true, description: 'The metric value' },
      { name: 'prefix', type: 'ReactNode', required: false, description: 'Content before value (e.g. icon or currency symbol)' },
      { name: 'suffix', type: 'ReactNode', required: false, description: 'Content after value (e.g. unit)' },
      { name: 'trend', type: '{ value: ReactNode; direction?: "up" | "down" | "neutral" }', required: false, description: 'Trend badge next to the value, e.g. { value: "+12%", direction: "up" }' },
      { name: 'formatter', type: '(val: number) => ReactNode', required: false, description: 'Formats numeric values' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Display size' },
    ],
    example: `import { Statistic } from '@dangbt/pro-ui'
import { DollarSign } from 'lucide-react'

export function DashboardStats() {
  return (
    <div className="grid grid-cols-3 gap-4">
      <Statistic
        title="Total Revenue"
        value={125430}
        prefix={<DollarSign size={16} />}
        trend={{ value: '+12.5%', direction: 'up' }}
        formatter={(v) => v.toLocaleString()}
      />
      <Statistic title="Active Users" value={2847} trend={{ value: '+8%', direction: 'up' }} />
      <Statistic title="Churn Rate" value="3.2%" trend={{ value: '-0.5%', direction: 'down' }} />
    </div>
  )
}`,
  },

  {
    name: 'Steps',
    importName: 'Steps',
    category: 'display',
    description: 'Multi-step progress indicator. Supports horizontal/vertical orientation, error state, clickable steps, and custom icons.',
    useCases: ['multi-step form', 'onboarding flow', 'progress indicator', 'wizard UI'],
    props: [
      { name: 'items', type: 'StepItem[]', required: true, description: 'Array of step definitions ({ title, description?, status?, icon? })' },
      { name: 'current', type: 'number', required: false, default: '0', description: 'Zero-based index of the current step' },
      { name: 'direction', type: "'horizontal' | 'vertical'", required: false, default: "'horizontal'", description: 'Layout direction' },
      { name: 'size', type: "'sm' | 'md'", required: false, default: "'md'", description: 'Size preset' },
      { name: 'onChange', type: '(index: number) => void', required: false, description: 'Called when a finished step is clicked (makes finished steps clickable)' },
    ],
    example: `import { Steps } from '@dangbt/pro-ui'
import { useState } from 'react'

export function OnboardingWizard() {
  const [step, setStep] = useState(0)

  return (
    <Steps
      current={step}
      onChange={setStep}
      items={[
        { title: 'Account', description: 'Create your account' },
        { title: 'Profile', description: 'Set up your profile' },
        { title: 'Done', description: 'All set!' },
      ]}
    />
  )
}`,
  },

  {
    name: 'ProgressList',
    importName: 'ProgressList',
    category: 'display',
    description:
      'Non-interactive multi-step progress indicator. Wraps React Aria ProgressList (react-aria-components >= 1.23). Steps before selectedKey are completed, the step at selectedKey is current, the rest are upcoming. Announces each step state to screen readers.',
    useCases: ['checkout progress', 'order tracking', 'onboarding progress', 'process status display'],
    props: [
      { name: 'items', type: 'ProgressListItemDef[]', required: true, description: 'Step definitions ({ id, title, description? })' },
      { name: 'selectedKey', type: 'Key', required: true, description: 'id of the current step (controlled)' },
      { name: 'direction', type: "'horizontal' | 'vertical'", required: false, default: "'horizontal'", description: 'Layout direction' },
      { name: 'size', type: "'sm' | 'md'", required: false, default: "'md'", description: 'Size preset' },
      { name: 'aria-label', type: 'string', required: false, description: 'Accessible name for the process, e.g. "Checkout"' },
      { name: 'className', type: 'string', required: false, description: 'Extra classes for the list' },
    ],
    example: `import { ProgressList } from '@dangbt/pro-ui'

export function CheckoutProgress({ step }: { step: string }) {
  return (
    <ProgressList
      aria-label="Checkout"
      selectedKey={step}
      items={[
        { id: 'cart', title: 'Cart', description: 'Your items' },
        { id: 'shipping', title: 'Shipping', description: 'Delivery address' },
        { id: 'payment', title: 'Payment', description: 'Card details' },
        { id: 'review', title: 'Review', description: 'Confirm order' },
      ]}
    />
  )
}`,
    notes:
      'Display-only — use Wizard when steps need to be interactive. selectedKey is required and controlled (no defaultSelectedKey).',
  },

  {
    name: 'Wizard',
    importName: 'Wizard',
    category: 'display',
    description:
      'Interactive multi-step process. Wraps React Aria Wizard (react-aria-components >= 1.23). Built-in Back / Next / Finish buttons, completed-step tracking, and keyboard navigation between reached steps.',
    useCases: ['sign-up flow', 'multi-step form', 'checkout wizard', 'setup wizard'],
    props: [
      { name: 'items', type: 'WizardItem[]', required: true, description: 'Step definitions ({ id, title, description?, content, disabled? })' },
      { name: 'stepListLabel', type: 'string', required: false, default: "'Steps'", description: 'Accessible name for the step list' },
      { name: 'showButtons', type: 'boolean', required: false, default: 'true', description: 'Show the built-in Back / Next / Finish buttons' },
      { name: 'previousLabel', type: 'ReactNode', required: false, default: "'Back'", description: 'Label of the Back button' },
      { name: 'nextLabel', type: 'ReactNode', required: false, default: "'Next'", description: 'Label of the Next button' },
      { name: 'finishLabel', type: 'ReactNode', required: false, default: "'Finish'", description: 'Label of the Finish button on the last step' },
      { name: 'onComplete', type: '() => void', required: false, description: 'Called when Finish is pressed on the last step' },
      { name: 'selectedKey', type: 'Key', required: false, description: 'Current step (controlled)' },
      { name: 'defaultSelectedKey', type: 'Key', required: false, description: 'Initially selected step (uncontrolled)' },
      { name: 'onSelectionChange', type: '(key: Key) => void', required: false, description: 'Called when the current step changes' },
      { name: 'completedKeys', type: 'Iterable<Key>', required: false, description: 'Keys of completed steps (default: steps before the current one)' },
      { name: 'allowsSelectingIncompleteSteps', type: 'boolean', required: false, default: 'false', description: 'Allow navigating to any non-disabled step' },
      { name: 'disabledKeys', type: 'Iterable<Key>', required: false, description: 'Keys of steps that cannot be selected' },
      { name: 'orientation', type: "'horizontal' | 'vertical'", required: false, default: "'horizontal'", description: 'Layout direction' },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable the step list and the built-in buttons' },
      { name: 'shouldForceMount', type: 'boolean', required: false, default: 'false', description: 'Keep all panels mounted so uncontrolled fields keep their values between steps (otherwise only the current panel is mounted)' },
    ],
    example: `import { Wizard } from '@dangbt/pro-ui'

export function SignUpWizard() {
  return (
    <Wizard
      stepListLabel="Sign up"
      items={[
        { id: 'account', title: 'Account', content: <AccountForm /> },
        { id: 'profile', title: 'Profile', content: <ProfileForm /> },
        { id: 'confirm', title: 'Confirm', content: <Summary /> },
      ]}
      onComplete={() => createAccount()}
    />
  )
}`,
    notes:
      'Use Wizard when steps need to be interactive; use ProgressList for display-only progress. Set showButtons={false} to render your own buttons — buttons with slot="previous" / slot="next" anywhere inside the wizard move between steps and are disabled automatically.',
  },

  {
    name: 'Empty',
    importName: 'Empty',
    category: 'display',
    description: 'Empty state placeholder with optional custom image, description, and action button.',
    useCases: ['empty state', 'no data placeholder', 'zero state UI'],
    props: [
      { name: 'description', type: 'ReactNode', required: false, default: "'No data'", description: 'Primary text' },
      { name: 'image', type: 'ReactNode', required: false, description: 'Custom illustration or icon (defaults to an inbox icon)' },
      { name: 'children', type: 'ReactNode', required: false, description: 'Extra content below the description (e.g. an action button)' },
    ],
    example: `import { Empty, Button } from '@dangbt/pro-ui'

export function EmptyUsers() {
  return (
    <Empty description="No users yet. Add your first user to get started.">
      <Button variant="primary" onPress={() => {}}>Add User</Button>
    </Empty>
  )
}`,
  },

  // ─── FOUNDATION ───────────────────────────────────────────────────────────
  {
    name: 'Button',
    importName: 'Button',
    category: 'form',
    description: 'Accessible button with variants (primary, secondary, ghost, danger), sizes, loading state, and icon support. Built on React Aria.',
    useCases: ['primary action', 'secondary action', 'danger action', 'icon button', 'loading button'],
    props: [
      { name: 'variant', type: "'primary' | 'secondary' | 'ghost' | 'danger'", required: false, default: "'secondary'", description: 'Visual style' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Button size' },
      { name: 'loading', type: 'boolean', required: false, description: 'Show spinner and disable interaction' },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable the button' },
      { name: 'onPress', type: '() => void', required: false, description: 'Press handler (use onPress, not onClick)' },
      { name: 'type', type: "'button' | 'submit' | 'reset'", required: false, default: "'button'", description: 'HTML button type' },
    ],
    example: `import { Button } from '@dangbt/pro-ui'
import { Plus, Trash2 } from 'lucide-react'

// Variants
<Button variant="primary" onPress={handleSave}>Save</Button>
<Button variant="secondary" onPress={handleCancel}>Cancel</Button>
<Button variant="ghost" onPress={handleEdit}>Edit</Button>
<Button variant="danger" onPress={handleDelete}>Delete</Button>

// With icon
<Button variant="primary" onPress={handleAdd}>
  <Plus size={16} /> Add Item
</Button>

// Loading state
<Button variant="primary" loading={isSubmitting} type="submit">
  Submit
</Button>`,
  },

  {
    name: 'Input',
    importName: 'Input',
    category: 'form',
    description: 'Text input field with label, description, and error message. Built on React Aria.',
    useCases: ['text input', 'search field', 'email input', 'password field'],
    props: [
      { name: 'label', type: 'string', required: false, description: 'Input label' },
      { name: 'type', type: "'text' | 'email' | 'password' | 'url' | 'tel' | 'search' | 'datetime-local'", required: false, default: "'text'", description: 'HTML input type' },
      { name: 'placeholder', type: 'string', required: false, description: 'Placeholder text' },
      { name: 'description', type: 'string', required: false, description: 'Helper text below input' },
      { name: 'errorMessage', type: 'ReactNode', required: false, description: 'Error text (also sets invalid state)' },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable the input' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Input size' },
    ],
    example: `import { Input } from '@dangbt/pro-ui'

<Input label="Email" type="email" placeholder="you@example.com" />
<Input label="Search" type="search" placeholder="Search..." />
<Input label="Name" errorMessage="Name is required" />`,
  },

  {
    name: 'Select',
    importName: 'Select',
    category: 'form',
    description: 'Accessible dropdown select with keyboard navigation. Built on React Aria.',
    useCases: ['dropdown selection', 'enum picker', 'status selector'],
    props: [
      { name: 'label', type: 'string', required: false, description: 'Select label' },
      { name: 'placeholder', type: 'string', required: false, description: 'Placeholder when no value selected' },
      { name: 'options', type: '{ value: string; label: string }[]', required: true, description: 'Options list' },
      { name: 'selectedKey', type: 'string', required: false, description: 'Controlled selected value' },
      { name: 'defaultSelectedKey', type: 'string', required: false, description: 'Uncontrolled default value' },
      { name: 'onSelectionChange', type: '(key: Key) => void', required: false, description: 'Called on selection' },
      { name: 'isInvalid', type: 'boolean', required: false, description: 'Show the invalid (danger) border' },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable the select' },
    ],
    example: `import { Select } from '@dangbt/pro-ui'

<Select
  label="Role"
  placeholder="Select a role"
  options={[
    { value: 'admin', label: 'Administrator' },
    { value: 'user', label: 'User' },
    { value: 'viewer', label: 'Viewer' },
  ]}
/>`,
  },

  {
    name: 'Badge',
    importName: 'Badge',
    category: 'display',
    description: 'Small status label with color variants for indicating states.',
    useCases: ['status badge', 'tag', 'label chip', 'count indicator'],
    props: [
      { name: 'color', type: "'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'", required: false, default: "'default'", description: 'Color variant' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Badge size' },
      { name: 'children', type: 'ReactNode', required: true, description: 'Badge content' },
    ],
    example: `import { Badge } from '@dangbt/pro-ui'

<Badge color="success">Active</Badge>
<Badge color="danger">Inactive</Badge>
<Badge color="warning">Pending</Badge>
<Badge color="info">Draft</Badge>`,
  },

  {
    name: 'Card',
    importName: 'Card',
    category: 'display',
    description: 'Container card with optional title, extra actions, footer, padding, and shadow.',
    useCases: ['content card', 'info panel', 'dashboard widget', 'settings section'],
    props: [
      { name: 'title', type: 'ReactNode', required: false, description: 'Card header title' },
      { name: 'extra', type: 'ReactNode', required: false, description: 'Header actions, right-aligned' },
      { name: 'footer', type: 'ReactNode', required: false, description: 'Card footer content' },
      { name: 'padding', type: 'boolean', required: false, default: 'true', description: 'Apply default body padding' },
      { name: 'shadow', type: 'boolean', required: false, default: 'false', description: 'Add a subtle shadow' },
      { name: 'children', type: 'ReactNode', required: true, description: 'Card body content' },
    ],
    example: `import { Card } from '@dangbt/pro-ui'

<Card title="Account Settings" extra={<Button variant="ghost" size="sm">Edit</Button>}>
  <p>Manage your account preferences here.</p>
</Card>`,
  },

  {
    name: 'Menu',
    importName: 'Menu',
    category: 'overlay',
    description: 'Dropdown action menu with keyboard navigation, icons, shortcuts, empty state, and async load-more paging.',
    useCases: ['action menu', 'context menu', 'dropdown options', 'more options button', 'async paged menu'],
    props: [
      { name: 'trigger', type: 'ReactNode', required: true, description: 'Element that opens the menu (e.g. a Button)' },
      { name: 'items', type: 'MenuItemDef[]', required: true, description: 'Menu item definitions ({ id, label, icon?, shortcut?, danger?, disabled?, separator? })' },
      { name: 'onAction', type: '(key: Key) => void', required: false, description: 'Called with the id of the selected item' },
      { name: 'onLoadMore', type: '() => void', required: false, description: 'Called when the load-more sentinel scrolls into view. Enables async paging and caps the menu height.' },
      { name: 'isLoading', type: 'boolean', required: false, description: 'Whether more items are loading. Shows a spinner in the load-more row and the empty state.' },
      { name: 'emptyContent', type: 'ReactNode', required: false, default: "'No items'", description: 'Content shown when items is empty' },
    ],
    example: `import { Menu, Button } from '@dangbt/pro-ui'
import type { MenuItemDef } from '@dangbt/pro-ui'
import { useCallback, useRef, useState } from 'react'

// Basic menu
<Menu
  trigger={<Button variant="secondary">Actions ▾</Button>}
  items={[
    { id: 'edit', label: 'Edit', shortcut: '⌘E' },
    { id: 'sep', label: '', separator: true },
    { id: 'delete', label: 'Delete', danger: true },
  ]}
  onAction={(key) => console.log(key)}
/>

// Async load-more menu: pages load as you scroll
function AsyncMenu() {
  const [items, setItems] = useState<MenuItemDef[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const page = useRef(0)

  const loadMore = useCallback(async () => {
    if (isLoading) return
    setIsLoading(true)
    const res = await fetch(\`/api/items?page=\${page.current + 1}\`)
    const data = await res.json()
    page.current += 1
    setItems((prev) => [...prev, ...data.items])
    setIsLoading(false)
  }, [isLoading])

  return (
    <Menu
      trigger={<Button variant="secondary">Async ▾</Button>}
      items={items}
      isLoading={isLoading}
      onLoadMore={loadMore}
      emptyContent="No items yet"
    />
  )
}`,
  },

  {
    name: 'Tabs',
    importName: 'Tabs',
    category: 'display',
    description: 'Accessible tab navigation with keyboard support. Built on React Aria.',
    useCases: ['tab navigation', 'content switcher', 'section tabs'],
    props: [
      { name: 'items', type: 'TabItem[]', required: true, description: 'Tab definitions ({ id, label, content, disabled? })' },
      { name: 'defaultSelectedKey', type: 'string', required: false, description: 'Default selected tab key (uncontrolled)' },
      { name: 'selectedKey', type: 'string', required: false, description: 'Controlled selected key' },
      { name: 'onSelectionChange', type: '(key: Key) => void', required: false, description: 'Called on tab change' },
    ],
    example: `import { Tabs } from '@dangbt/pro-ui'

<Tabs
  defaultSelectedKey="overview"
  items={[
    { id: 'overview', label: 'Overview', content: 'Overview content' },
    { id: 'activity', label: 'Activity', content: 'Activity content' },
    { id: 'settings', label: 'Settings', content: 'Settings content' },
  ]}
/>`,
  },

  {
    name: 'Alert',
    importName: 'Alert',
    category: 'feedback',
    description: 'Inline alert message with icon and color variants for info, success, warning, and error states.',
    useCases: ['inline alert', 'warning message', 'error banner', 'info notice'],
    props: [
      { name: 'variant', type: "'info' | 'success' | 'warning' | 'danger'", required: false, default: "'info'", description: 'Alert severity' },
      { name: 'title', type: 'string', required: false, description: 'Alert headline' },
      { name: 'children', type: 'ReactNode', required: true, description: 'Alert body text' },
      { name: 'closable', type: 'boolean', required: false, default: 'false', description: 'Show a dismiss button' },
      { name: 'icon', type: 'boolean', required: false, default: 'true', description: 'Show the severity icon' },
    ],
    example: `import { Alert } from '@dangbt/pro-ui'

<Alert variant="warning" title="Heads up">
  Your trial expires in 3 days. Upgrade to keep access.
</Alert>
<Alert variant="danger" closable>
  Failed to save changes. Please try again.
</Alert>`,
  },

  {
    name: 'Avatar',
    importName: 'Avatar, AvatarGroup',
    category: 'display',
    description: 'User avatar with image, initials fallback, and size variants. AvatarGroup stacks multiple avatars.',
    useCases: ['user avatar', 'profile picture', 'team members display'],
    props: [
      { name: 'src', type: 'string', required: false, description: 'Image URL' },
      { name: 'name', type: 'string', required: false, description: 'Name for initials fallback and aria-label' },
      { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'", required: false, default: "'md'", description: 'Avatar size' },
      { name: 'avatars', type: 'AvatarProps[]', required: false, description: 'AvatarGroup only — avatar definitions ({ src?, name?, size? })' },
      { name: 'max', type: 'number', required: false, description: 'AvatarGroup only — max avatars before the overflow indicator' },
    ],
    example: `import { Avatar, AvatarGroup } from '@dangbt/pro-ui'

<Avatar src="/avatar.jpg" name="John Doe" size="md" />
<Avatar name="Jane Smith" size="lg" /> {/* initials fallback */}

<AvatarGroup
  max={3}
  avatars={[
    { name: 'Alice' },
    { name: 'Bob' },
    { name: 'Charlie' },
    { name: 'Diana' },
  ]}
/>`,
    notes: 'AvatarGroup takes an avatars array prop — not children.',
  },

  {
    name: 'Tooltip',
    importName: 'Tooltip',
    category: 'overlay',
    description: 'Accessible tooltip on hover/focus with customizable placement.',
    useCases: ['hover tooltip', 'icon label', 'help text on hover'],
    props: [
      { name: 'content', type: 'string | ReactNode', required: true, description: 'Tooltip text or content' },
      { name: 'placement', type: 'Placement', required: false, default: "'top'", description: 'Tooltip placement' },
      { name: 'delay', type: 'number', required: false, default: '400', description: 'Delay in ms before the tooltip opens' },
      { name: 'children', type: 'ReactNode', required: true, description: 'The element that triggers the tooltip' },
    ],
    example: `import { Tooltip, Button } from '@dangbt/pro-ui'
import { Info } from 'lucide-react'

<Tooltip content="This field is required for compliance">
  <Button variant="ghost" size="sm"><Info size={14} /></Button>
</Tooltip>`,
  },

  {
    name: 'PreviewCard',
    importName: 'PreviewCard',
    category: 'overlay',
    description: 'Popover that opens on hover, focus, or long-press of its trigger. Unlike a tooltip, it may contain interactive content (links, buttons). Built on React Aria PreviewTrigger. Great for GitHub-style user/link preview cards.',
    useCases: ['user preview card', 'link preview', 'hover card with actions', 'rich hover tooltip'],
    props: [
      { name: 'children', type: 'ReactNode', required: true, description: 'The trigger element (e.g. a Link or Button). Must be focusable.' },
      { name: 'content', type: 'ReactNode', required: true, description: 'Content rendered inside the card. May contain interactive elements.' },
      { name: 'delay', type: 'number', required: false, default: '600', description: 'Delay in ms before the card opens on hover/focus' },
      { name: 'closeDelay', type: 'number', required: false, default: '300', description: 'Delay in ms before the card closes' },
      { name: 'placement', type: 'Placement', required: false, default: "'bottom'", description: 'Placement relative to the trigger' },
      { name: 'showArrow', type: 'boolean', required: false, default: 'false', description: 'Show arrow pointing at the trigger' },
      { name: 'isOpen', type: 'boolean', required: false, description: 'Controlled open state' },
      { name: 'defaultOpen', type: 'boolean', required: false, description: 'Uncontrolled initial open state' },
      { name: 'onOpenChange', type: '(isOpen: boolean) => void', required: false, description: 'Called when open state changes' },
    ],
    example: `import { PreviewCard, Link, Avatar, Button } from '@dangbt/pro-ui'

<PreviewCard
  content={
    <div className="w-64">
      <div className="flex items-center gap-3">
        <Avatar size="lg" name="Jane Cooper" />
        <div>
          <p className="text-sm font-semibold">Jane Cooper</p>
          <p className="text-xs text-fg-muted">@janecooper</p>
        </div>
      </div>
      <p className="mt-2 text-xs text-fg-2">Frontend engineer building accessible design systems.</p>
      <Button variant="primary" className="mt-3 w-full">Follow</Button>
    </div>
  }
>
  <Link>@janecooper</Link>
</PreviewCard>`,
  },

  {
    name: 'Spinner',
    importName: 'Spinner',
    category: 'feedback',
    description: 'Loading spinner with size and color variants.',
    useCases: ['loading indicator', 'async operation feedback'],
    props: [
      { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Spinner size' },
      { name: 'variant', type: "'primary' | 'white' | 'gray'", required: false, default: "'primary'", description: 'Spinner color' },
      { name: 'label', type: 'string', required: false, description: 'Accessible label / visible text next to the spinner' },
    ],
    example: `import { Spinner } from '@dangbt/pro-ui'

{isLoading && <Spinner size="sm" />}
<Spinner label="Loading data..." />`,
  },

  {
    name: 'Skeleton',
    importName: 'Skeleton',
    category: 'feedback',
    description: 'Content placeholder skeleton for loading states.',
    useCases: ['loading skeleton', 'content placeholder', 'shimmer loading'],
    props: [
      { name: 'className', type: 'string', required: false, description: 'Custom classes for size/shape (e.g. w-full h-4 rounded)' },
      { name: 'variant', type: "'text' | 'rect' | 'circle'", required: false, default: "'rect'", description: 'Shape preset' },
      { name: 'lines', type: 'number', required: false, default: '1', description: 'Number of skeleton lines to render (text variant)' },
    ],
    example: `import { Skeleton } from '@dangbt/pro-ui'

{isLoading ? (
  <div className="space-y-2">
    <Skeleton className="h-4 w-3/4 rounded" />
    <Skeleton className="h-4 w-full rounded" />
    <Skeleton className="h-4 w-1/2 rounded" />
  </div>
) : <ActualContent />}`,
  },

  // ─── FORM: ADDITIONAL INPUTS ──────────────────────────────────────────────

  {
    name: 'Textarea',
    importName: 'Textarea',
    category: 'form',
    description: 'Multi-line text input with label, placeholder, and resize support.',
    useCases: ['multi-line input', 'description field', 'comments', 'long text input'],
    props: [
      { name: 'label', type: 'string', required: false, description: 'Field label' },
      { name: 'placeholder', type: 'string', required: false, description: 'Placeholder text' },
      { name: 'rows', type: 'number', required: false, default: '3', description: 'Initial visible rows' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Input size' },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable the textarea' },
      { name: 'isReadOnly', type: 'boolean', required: false, description: 'Make the textarea read-only' },
    ],
    example: `import { Textarea } from '@dangbt/pro-ui'

<Textarea
  label="Description"
  placeholder="Write a description..."
  rows={4}
/>`,
  },

  {
    name: 'NumberField',
    importName: 'NumberField',
    category: 'form',
    description: 'Numeric input with increment/decrement buttons, min/max, and formatting support.',
    useCases: ['number input', 'quantity picker', 'price input', 'age field'],
    props: [
      { name: 'label', type: 'string', required: false, description: 'Field label' },
      { name: 'placeholder', type: 'string', required: false, description: 'Placeholder text' },
      { name: 'minValue', type: 'number', required: false, description: 'Minimum allowed value' },
      { name: 'maxValue', type: 'number', required: false, description: 'Maximum allowed value' },
      { name: 'step', type: 'number', required: false, default: '1', description: 'Increment/decrement step' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Field size' },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable the field' },
    ],
    example: `import { NumberField } from '@dangbt/pro-ui'

<NumberField label="Quantity" minValue={1} maxValue={100} step={1} />
<NumberField label="Price" minValue={0} step={0.01} />`,
  },

  {
    name: 'SearchField',
    importName: 'SearchField',
    category: 'form',
    description: 'Search input with built-in search icon and clear button.',
    useCases: ['search input', 'filter field', 'quick search bar'],
    props: [
      { name: 'label', type: 'string', required: false, description: 'Field label' },
      { name: 'placeholder', type: 'string', required: false, default: "'Search...'", description: 'Placeholder text' },
      { name: 'onSubmit', type: '(value: string) => void', required: false, description: 'Called on Enter or search submit' },
      { name: 'onChange', type: '(value: string) => void', required: false, description: 'Called on every keystroke' },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable the field' },
    ],
    example: `import { SearchField } from '@dangbt/pro-ui'

<SearchField
  placeholder="Search users..."
  onSubmit={(value) => handleSearch(value)}
/>`,
  },

  {
    name: 'Checkbox',
    importName: 'Checkbox, CheckboxGroup',
    category: 'form',
    description: 'Accessible checkbox with animated checkmark. CheckboxGroup renders a labeled group of checkboxes from an options array.',
    useCases: ['checkbox', 'multi-select options', 'terms acceptance', 'checkbox group'],
    props: [
      { name: 'isSelected', type: 'boolean', required: false, description: 'Controlled checked state' },
      { name: 'defaultSelected', type: 'boolean', required: false, description: 'Uncontrolled default state' },
      { name: 'onChange', type: '(isSelected: boolean) => void', required: false, description: 'Called when state changes' },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable the checkbox' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Checkbox size' },
      { name: 'children', type: 'ReactNode', required: false, description: 'Label content' },
      { name: 'description', type: 'ReactNode', required: false, description: 'Help text below the checkbox, linked via aria-describedby' },
      { name: 'errorMessage', type: 'ReactNode', required: false, description: 'Error text shown when isInvalid is set' },
      { name: 'isInvalid', type: 'boolean', required: false, description: 'Marks the checkbox invalid and reveals errorMessage / validation errors' },
    ],
    notes: 'CheckboxGroup props: `label`, `options: { value, label, disabled? }[]`, `orientation: "horizontal" | "vertical"`, `value`, `onChange`, plus group-level `description` and `errorMessage` (with `isInvalid`). Both Checkbox and CheckboxGroup render description/error text linked for accessibility via aria-describedby.',
    example: `import { Checkbox, CheckboxGroup } from '@dangbt/pro-ui'

// Single checkbox
<Checkbox defaultSelected>Accept terms and conditions</Checkbox>

// With description
<Checkbox description="We'll only email you about security alerts.">
  Enable security alerts
</Checkbox>

// Invalid with error message
<Checkbox isInvalid errorMessage="You must accept the terms.">
  Accept terms and conditions
</Checkbox>

// Group
<CheckboxGroup
  label="Permissions"
  options={[
    { value: 'read', label: 'Read' },
    { value: 'write', label: 'Write' },
    { value: 'admin', label: 'Admin', disabled: true },
  ]}
  defaultValue={['read']}
/>`,
  },

  {
    name: 'RadioGroup',
    importName: 'RadioGroup',
    category: 'form',
    description: 'Accessible radio button group rendered from an options array.',
    useCases: ['radio buttons', 'single choice', 'option picker', 'enum selection'],
    props: [
      { name: 'label', type: 'string', required: false, description: 'Group label' },
      { name: 'options', type: '{ value: string; label: string; description?: string; disabled?: boolean }[]', required: true, description: 'Radio options' },
      { name: 'orientation', type: "'horizontal' | 'vertical'", required: false, default: "'vertical'", description: 'Layout direction' },
      { name: 'value', type: 'string', required: false, description: 'Controlled selected value' },
      { name: 'onChange', type: '(value: string) => void', required: false, description: 'Called when selection changes' },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable all radios' },
      { name: 'description', type: 'ReactNode', required: false, description: 'Group-level help text, linked via aria-describedby' },
      { name: 'errorMessage', type: 'ReactNode', required: false, description: 'Group-level error text shown when isInvalid is set' },
      { name: 'isInvalid', type: 'boolean', required: false, description: 'Marks the group invalid and reveals errorMessage / validation errors' },
    ],
    notes: 'Each option `description` is rendered through RadioField so the radio input is linked to it via aria-describedby.',
    example: `import { RadioGroup } from '@dangbt/pro-ui'

<RadioGroup
  label="Billing Cycle"
  description="You can change this later in settings."
  options={[
    { value: 'monthly', label: 'Monthly', description: '$9/month' },
    { value: 'yearly', label: 'Yearly', description: '$90/year — save 17%' },
  ]}
  defaultValue="monthly"
/>

// Invalid group
<RadioGroup
  label="Billing Cycle"
  isInvalid
  errorMessage="Please select a billing cycle."
  options={[
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' },
  ]}
/>`,
  },

  {
    name: 'Switch',
    importName: 'Switch',
    category: 'form',
    description: 'Toggle switch for boolean settings. Visually distinct from a checkbox.',
    useCases: ['toggle switch', 'on/off setting', 'feature toggle', 'boolean preference'],
    props: [
      { name: 'isSelected', type: 'boolean', required: false, description: 'Controlled on/off state' },
      { name: 'defaultSelected', type: 'boolean', required: false, description: 'Uncontrolled default state' },
      { name: 'onChange', type: '(isSelected: boolean) => void', required: false, description: 'Called when toggled' },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable the switch' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Switch size' },
      { name: 'children', type: 'ReactNode', required: false, description: 'Label content' },
      { name: 'description', type: 'ReactNode', required: false, description: 'Help text below the switch, linked via aria-describedby' },
      { name: 'errorMessage', type: 'ReactNode', required: false, description: 'Error text shown when isInvalid is set' },
      { name: 'isInvalid', type: 'boolean', required: false, description: 'Marks the switch invalid and reveals errorMessage / validation errors' },
    ],
    example: `import { Switch } from '@dangbt/pro-ui'

<Switch defaultSelected>Email notifications</Switch>
<Switch isSelected={enabled} onChange={setEnabled}>
  Dark mode
</Switch>

// With description
<Switch description="Automatically back up your data every hour.">
  Hourly backups
</Switch>

// Invalid with error message
<Switch isInvalid errorMessage="You must enable two-factor authentication.">
  Two-factor authentication
</Switch>`,
  },

  {
    name: 'Slider',
    importName: 'Slider',
    category: 'form',
    description: 'Range slider with optional label and value output display. Pass a two-item array to render a two-thumb range slider; the filled portion is rendered with React Aria\'s SliderFill.',
    useCases: ['range slider', 'volume control', 'price range', 'opacity slider', 'min/max range'],
    props: [
      { name: 'label', type: 'string', required: false, description: 'Slider label' },
      { name: 'minValue', type: 'number', required: false, default: '0', description: 'Minimum value' },
      { name: 'maxValue', type: 'number', required: false, default: '100', description: 'Maximum value' },
      { name: 'step', type: 'number', required: false, default: '1', description: 'Step increment' },
      { name: 'defaultValue', type: 'number | number[]', required: false, description: 'Uncontrolled default value. Use a 2-item array (e.g. [20, 80]) for a range slider.' },
      { name: 'value', type: 'number | number[]', required: false, description: 'Controlled value. Use a 2-item array for a range slider.' },
      { name: 'onChange', type: '(value: number | number[]) => void', required: false, description: 'Called on change' },
      { name: 'showOutput', type: 'boolean', required: false, default: 'true', description: 'Show current value text' },
    ],
    example: `import { Slider } from '@dangbt/pro-ui'

<Slider label="Volume" defaultValue={70} />
<Slider label="Price" minValue={0} maxValue={1000} step={10} defaultValue={200} />

{/* Two-thumb range slider */}
<Slider label="Price range" minValue={0} maxValue={1000} step={10} defaultValue={[200, 700]} />`,
  },

  {
    name: 'Table',
    importName: 'Table',
    category: 'data',
    description: 'Lightweight static HTML table with a compound API. Use for simple, non-paginated data. For server-side data (search, sort, pagination), use ProTable instead. Subcomponents: Table.Head, Table.Body, Table.Foot, Table.Row, Table.HeaderCell, Table.Cell.',
    useCases: ['static table', 'simple data table', 'summary table', 'totals footer'],
    props: [
      { name: 'bordered', type: 'boolean', required: false, description: 'Add borders around the table and cells' },
      { name: 'striped', type: 'boolean', required: false, description: 'Alternate row background colours' },
      { name: 'hoverable', type: 'boolean', required: false, description: 'Highlight rows on hover' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Cell density' },
    ],
    notes: 'Table.Foot renders a `<tfoot>` (styled like the head but with a top border and medium-weight text) — use it for totals/summary rows. Compose footer rows with Table.Row + Table.Cell, same as the body.',
    example: `import { Table } from '@dangbt/pro-ui'

<Table bordered hoverable>
  <Table.Head>
    <Table.Row>
      <Table.HeaderCell>Item</Table.HeaderCell>
      <Table.HeaderCell>Amount</Table.HeaderCell>
    </Table.Row>
  </Table.Head>
  <Table.Body>
    <Table.Row>
      <Table.Cell>Widget</Table.Cell>
      <Table.Cell>$10</Table.Cell>
    </Table.Row>
    <Table.Row>
      <Table.Cell>Gadget</Table.Cell>
      <Table.Cell>$20</Table.Cell>
    </Table.Row>
  </Table.Body>
  <Table.Foot>
    <Table.Row>
      <Table.Cell>Total</Table.Cell>
      <Table.Cell>$30</Table.Cell>
    </Table.Row>
  </Table.Foot>
</Table>`,
  },

  {
    name: 'DatePicker',
    importName: 'DatePicker, DateRangePicker, DateField, Calendar, RangeCalendar',
    category: 'form',
    description: 'Date picker with calendar popover. Also includes DateRangePicker for date ranges, DateField for inline editing, and standalone Calendar.',
    useCases: ['date picker', 'date range picker', 'calendar', 'date input', 'booking dates'],
    props: [
      { name: 'label', type: 'string', required: false, description: 'Field label' },
      { name: 'value', type: 'DateValue', required: false, description: 'Controlled date value (use @internationalized/date types)' },
      { name: 'defaultValue', type: 'DateValue', required: false, description: 'Uncontrolled default date' },
      { name: 'onChange', type: '(value: DateValue) => void', required: false, description: 'Called when date changes' },
      { name: 'minValue', type: 'DateValue', required: false, description: 'Minimum selectable date' },
      { name: 'maxValue', type: 'DateValue', required: false, description: 'Maximum selectable date' },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable the picker' },
      { name: 'showMonthYearPicker', type: 'boolean', required: false, default: 'false', description: 'Show month + year dropdown pickers in the calendar header (also on DateRangePicker, Calendar, RangeCalendar)' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Field size' },
    ],
    notes: 'Requires `@internationalized/date` for DateValue types. Import: `import { today, getLocalTimeZone } from "@internationalized/date"`. `showMonthYearPicker` (default false) adds month + year dropdowns to the calendar header on DatePicker, DateRangePicker, Calendar and RangeCalendar; the year list respects minValue/maxValue.',
    example: `import { DatePicker, DateRangePicker, Calendar } from '@dangbt/pro-ui'
import { today, getLocalTimeZone } from '@internationalized/date'

// Single date
<DatePicker label="Start date" />

// Date range
<DateRangePicker
  label="Booking period"
  minValue={today(getLocalTimeZone())}
/>

// Jump to any month/year from the header
<DatePicker label="Birthday" showMonthYearPicker />
<Calendar showMonthYearPicker />`,
  },

  {
    name: 'TimeField',
    importName: 'TimeField',
    category: 'form',
    description: 'Time input with segmented hour/minute/second editing.',
    useCases: ['time input', 'time picker', 'schedule time', 'clock field'],
    props: [
      { name: 'label', type: 'string', required: false, description: 'Field label' },
      { name: 'value', type: 'TimeValue', required: false, description: 'Controlled time value' },
      { name: 'defaultValue', type: 'TimeValue', required: false, description: 'Uncontrolled default time' },
      { name: 'onChange', type: '(value: TimeValue) => void', required: false, description: 'Called when time changes' },
      { name: 'hourCycle', type: '12 | 24', required: false, description: '12-hour or 24-hour display' },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable the field' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Field size' },
    ],
    example: `import { TimeField } from '@dangbt/pro-ui'

<TimeField label="Meeting time" />
<TimeField label="Closing time" hourCycle={24} />`,
  },

  {
    name: 'TagGroup',
    importName: 'TagGroup',
    category: 'form',
    description: 'Displays a list of tags with optional color variants and removal support.',
    useCases: ['tag list', 'chip group', 'label tags', 'removable tags', 'multi-select chips'],
    props: [
      { name: 'label', type: 'string', required: false, description: 'Group label' },
      { name: 'items', type: 'TagItem[]', required: true, description: 'Tag items ({ id, label, color? })' },
      { name: 'onRemove', type: '(keys: Selection) => void', required: false, description: 'If provided, shows remove button on each tag' },
      { name: 'selectionMode', type: "'none' | 'single' | 'multiple'", required: false, description: 'Tag selection behavior' },
      { name: 'onSelectionChange', type: '(keys: Selection) => void', required: false, description: 'Called when selection changes' },
    ],
    example: `import { TagGroup } from '@dangbt/pro-ui'
import { useState } from 'react'

function TagsDemo() {
  const [tags, setTags] = useState([
    { id: '1', label: 'React', color: 'primary' as const },
    { id: '2', label: 'TypeScript', color: 'info' as const },
    { id: '3', label: 'Tailwind', color: 'success' as const },
  ])

  return (
    <TagGroup
      label="Skills"
      items={tags}
      onRemove={(keys) => setTags(tags.filter(t => !keys.has(t.id)))}
    />
  )
}`,
  },

  {
    name: 'TokenField',
    importName: 'TokenField, TokenFieldValue, TagFieldValue',
    category: 'form',
    description:
      'Alpha. A text input with inline, keyboard-selectable tokens (tags / mentions). Wraps React Aria Components\' alpha TokenField. Value is RAC\'s TokenFieldValue<T> — a list of segments, each either { type: "text", text } or { type: "token", text, value? }.',
    useCases: ['tag input', 'mention input (@user)', 'structured search field', 'inline token editor'],
    props: [
      { name: 'label', type: 'string', required: false, description: 'Field label' },
      { name: 'description', type: 'string', required: false, description: 'Helper text below the field' },
      { name: 'errorMessage', type: 'ReactNode', required: false, description: 'Error message below the field' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Visual size' },
      { name: 'placeholder', type: 'string', required: false, description: 'Placeholder shown when empty' },
      { name: 'value', type: 'TokenFieldValue<T>', required: false, description: 'Controlled value' },
      { name: 'defaultValue', type: 'TokenFieldValue<T>', required: false, description: 'Uncontrolled initial value' },
      { name: 'onChange', type: '(value: TokenFieldValue<T>) => void', required: false, description: 'Called when the value changes' },
      { name: 'renderToken', type: '(token: TokenSegment<T>) => ReactNode', required: false, description: "Customise a token's content; defaults to token.text" },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable the field' },
      { name: 'isReadOnly', type: 'boolean', required: false, description: 'Make the field read only' },
    ],
    notes:
      'Alpha: the underlying React Aria TokenField API is alpha and may change. Build values with `new TokenFieldValue([{ type: "text", text }, { type: "token", text, value? }])`. For a tag input where typed text becomes tokens, use `TagFieldValue` (a TokenFieldValue subclass whose tokenize splits on commas/newlines) together with `allowsNewlines`. Tokens are keyboard-selectable and deletable via RAC behaviour — do not add custom key handling.',
    example: `import { TokenField, TokenFieldValue, TagFieldValue } from '@dangbt/pro-ui'
import { useState } from 'react'

// Tag input — TagFieldValue turns typed text into tokens on comma/Enter.
function TagInput() {
  const [tags, setTags] = useState(
    () => new TagFieldValue([{ type: 'token', text: 'design' }]),
  )

  return (
    <TokenField
      label="Topics"
      description="Type a tag and press comma or Enter."
      value={tags}
      onChange={setTags}
      allowsNewlines
    />
  )
}

// @mention — tokens carry an arbitrary value.
function MentionInput() {
  const [value, setValue] = useState(
    () =>
      new TokenFieldValue<{ id: string }>([
        { type: 'text', text: 'Ping ' },
        { type: 'token', text: '@ada', value: { id: 'u1' } },
        { type: 'text', text: ' about the release.' },
      ]),
  )

  return (
    <TokenField<{ id: string }>
      label="Message"
      placeholder="Mention someone with @…"
      value={value}
      onChange={setValue}
    />
  )
}`,
  },

  {
    name: 'ToggleButton',
    importName: 'ToggleButton, ToggleButtonGroup',
    category: 'form',
    description: 'Button that toggles on/off with selected state styling. ToggleButtonGroup manages single or multiple selection.',
    useCases: ['toggle button', 'on/off button', 'toolbar toggle', 'view mode switcher', 'filter toggle'],
    props: [
      { name: 'isSelected', type: 'boolean', required: false, description: 'Controlled selected state' },
      { name: 'defaultSelected', type: 'boolean', required: false, description: 'Uncontrolled default' },
      { name: 'onChange', type: '(isSelected: boolean) => void', required: false, description: 'Called when state changes' },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable the button' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Button size' },
      { name: 'children', type: 'ReactNode', required: true, description: 'Button content' },
    ],
    notes: 'ToggleButtonGroup props: `selectionMode: "single" | "multiple"`, `selectedKeys`, `onSelectionChange`.',
    example: `import { ToggleButton, ToggleButtonGroup } from '@dangbt/pro-ui'
import { Grid, List } from 'lucide-react'

// Single toggle
<ToggleButton defaultSelected>Bold</ToggleButton>

// Group for view mode
<ToggleButtonGroup selectionMode="single" defaultSelectedKeys={['grid']}>
  <ToggleButton id="grid"><Grid size={16} /> Grid</ToggleButton>
  <ToggleButton id="list"><List size={16} /> List</ToggleButton>
</ToggleButtonGroup>`,
  },

  {
    name: 'AsyncSelect',
    importName: 'AsyncSelect',
    category: 'form',
    description: 'Select with server-side search and infinite scroll. Fetches options on demand via a fetch function.',
    useCases: ['async dropdown', 'server-side search', 'large dataset select', 'user picker', 'infinite scroll select'],
    props: [
      { name: 'fetchOptions', type: '(params: { search: string; page: number; pageSize: number }) => Promise<{ options: T[]; hasMore: boolean }>', required: true, description: 'Async function to load options' },
      { name: 'value', type: 'string | null', required: false, description: 'Controlled selected value' },
      { name: 'onChange', type: '(value: string | null, option: T | null) => void', required: false, description: 'Called when selection changes' },
      { name: 'label', type: 'string', required: false, description: 'Field label' },
      { name: 'placeholder', type: 'string', required: false, default: "'Select...'", description: 'Placeholder text' },
      { name: 'pageSize', type: 'number', required: false, default: '20', description: 'Options per page' },
      { name: 'debounceMs', type: 'number', required: false, default: '300', description: 'Search debounce delay' },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable the select' },
    ],
    example: `import { AsyncSelect } from '@dangbt/pro-ui'

<AsyncSelect
  label="Assign user"
  placeholder="Search users..."
  fetchOptions={async ({ search, page, pageSize }) => {
    const res = await fetch(\`/api/users?q=\${search}&page=\${page}&limit=\${pageSize}\`)
    const data = await res.json()
    return { options: data.items, hasMore: data.hasMore }
  }}
  onChange={(value, option) => setAssignee(value)}
/>`,
  },

  {
    name: 'ComboBox',
    importName: 'ComboBox',
    category: 'form',
    description: 'Editable select with typeahead filtering. User can type to filter options from a static list.',
    useCases: ['combobox', 'typeahead', 'filterable dropdown', 'editable select'],
    props: [
      { name: 'label', type: 'string', required: false, description: 'Field label' },
      { name: 'placeholder', type: 'string', required: false, default: "'Type to search...'", description: 'Input placeholder' },
      { name: 'options', type: '{ value: string; label: string }[]', required: true, description: 'Available options' },
      { name: 'selectedKey', type: 'string', required: false, description: 'Controlled selected value' },
      { name: 'onSelectionChange', type: '(key: string) => void', required: false, description: 'Called when an option is selected' },
      { name: 'isDisabled', type: 'boolean', required: false, description: 'Disable the field' },
    ],
    example: `import { ComboBox } from '@dangbt/pro-ui'

<ComboBox
  label="Country"
  placeholder="Search countries..."
  options={[
    { value: 'vn', label: 'Vietnam' },
    { value: 'us', label: 'United States' },
    { value: 'uk', label: 'United Kingdom' },
  ]}
/>`,
  },

  {
    name: 'Autocomplete',
    importName: 'Autocomplete',
    category: 'form',
    description: 'Search field with a filtered suggestion list below. Items filter as the user types.',
    useCases: ['autocomplete', 'live search suggestions', 'type-ahead suggestions', 'command palette'],
    props: [
      { name: 'label', type: 'string', required: false, description: 'Field label' },
      { name: 'placeholder', type: 'string', required: false, default: "'Search...'", description: 'Input placeholder' },
      { name: 'items', type: '{ id: string; label: string; description?: string }[]', required: true, description: 'Items to filter and show' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Field size' },
    ],
    example: `import { Autocomplete } from '@dangbt/pro-ui'

<Autocomplete
  label="Select framework"
  items={[
    { id: 'react', label: 'React', description: 'UI library by Meta' },
    { id: 'vue', label: 'Vue', description: 'Progressive framework' },
    { id: 'svelte', label: 'Svelte', description: 'Compiler framework' },
  ]}
/>`,
  },

  {
    name: 'FileTrigger',
    importName: 'FileTrigger',
    category: 'form',
    description: 'Wraps a button/element to trigger a file picker dialog. Use alongside DropZone or a custom upload button.',
    useCases: ['file upload button', 'image upload trigger', 'document upload'],
    props: [
      { name: 'acceptedFileTypes', type: 'string[]', required: false, description: 'Allowed MIME types (e.g. ["image/*", "application/pdf"])' },
      { name: 'allowsMultiple', type: 'boolean', required: false, description: 'Allow selecting multiple files' },
      { name: 'onSelect', type: '(files: FileList | null) => void', required: false, description: 'Called with selected files' },
      { name: 'children', type: 'ReactNode', required: true, description: 'Trigger element (typically a Button)' },
    ],
    example: `import { FileTrigger, Button } from '@dangbt/pro-ui'

<FileTrigger
  acceptedFileTypes={['image/*']}
  allowsMultiple={false}
  onSelect={(files) => files && handleUpload(files[0])}
>
  <Button variant="secondary">Upload Image</Button>
</FileTrigger>`,
  },

  {
    name: 'DropZone',
    importName: 'DropZone',
    category: 'form',
    description: 'Drag-and-drop file upload zone with visual drop target feedback and click-to-browse fallback.',
    useCases: ['drag and drop upload', 'file drop zone', 'image upload area', 'document upload'],
    props: [
      { name: 'label', type: 'string', required: false, default: "'Drop files here'", description: 'Primary label text' },
      { name: 'description', type: 'string', required: false, description: 'Supporting description text' },
      { name: 'accept', type: 'string[]', required: false, description: 'Accepted MIME types (e.g. ["image/*"])' },
      { name: 'allowsMultiple', type: 'boolean', required: false, description: 'Allow multiple files' },
      { name: 'onFiles', type: '(files: FileList) => void', required: false, description: 'Called with dropped or selected files' },
      { name: 'isDisabled', type: 'boolean', required: false, default: 'false', description: 'Disables drag, click, and keyboard interaction' },
    ],
    example: `import { DropZone } from '@dangbt/pro-ui'

<DropZone
  label="Drop images here"
  description="PNG, JPG up to 5MB"
  accept={['image/*']}
  onFiles={(files) => handleUpload(files)}
/>

// Disabled state:
<DropZone label="Upload disabled" isDisabled />`,
  },

  {
    name: 'ColorPicker',
    importName: 'ColorPicker, ColorSwatch, ColorSwatchPicker, ColorField, ColorArea, ColorWheel, ColorSlider',
    category: 'form',
    description: 'Full-featured color picker with color area, sliders, hex field, and preset swatches. Renders its own trigger button and popover.',
    useCases: ['color picker', 'color selector', 'theme color', 'paint tool'],
    props: [
      { name: 'value', type: 'Color', required: false, description: 'Controlled color value (use Color type from @dangbt/pro-ui)' },
      { name: 'defaultValue', type: 'string | Color', required: false, description: 'Uncontrolled default color (e.g. "#ff0000")' },
      { name: 'onChange', type: '(color: Color) => void', required: false, description: 'Called when color changes' },
      { name: 'label', type: 'string', required: false, description: 'Label above the trigger button' },
      { name: 'presetColors', type: 'string[]', required: false, description: 'Preset swatches shown inside the popover' },
    ],
    notes: 'ColorPicker renders its own trigger button + popover — it takes no children. ColorSwatchPicker takes a colors: string[] prop (not children).',
    example: `import { ColorPicker, ColorSwatchPicker } from '@dangbt/pro-ui'

<ColorPicker
  label="Brand color"
  defaultValue="#0ea5e9"
  presetColors={['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6']}
/>

// Standalone swatch grid:
<ColorSwatchPicker
  colors={['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6']}
  defaultValue="#ef4444"
  onChange={(color) => console.log(color.toString('hex'))}
/>`,
  },

  // ─── FEEDBACK: ADDITIONAL ─────────────────────────────────────────────────

  {
    name: 'ProgressBar',
    importName: 'ProgressBar',
    category: 'feedback',
    description: 'Horizontal progress bar with value, label, and indeterminate mode for unknown durations.',
    useCases: ['progress bar', 'upload progress', 'task completion', 'loading bar', 'indeterminate loading'],
    props: [
      { name: 'value', type: 'number', required: false, description: 'Current value (0–100 by default)' },
      { name: 'minValue', type: 'number', required: false, default: '0', description: 'Minimum value' },
      { name: 'maxValue', type: 'number', required: false, default: '100', description: 'Maximum value' },
      { name: 'label', type: 'string', required: false, description: 'Progress label' },
      { name: 'showValue', type: 'boolean', required: false, default: 'false', description: 'Show percentage text' },
      { name: 'variant', type: "'primary' | 'success' | 'warning' | 'danger'", required: false, default: "'primary'", description: 'Color variant' },
      { name: 'size', type: "'sm' | 'md'", required: false, default: "'md'", description: 'Track height' },
      { name: 'isIndeterminate', type: 'boolean', required: false, description: 'Animate as indeterminate (unknown duration)' },
    ],
    example: `import { ProgressBar } from '@dangbt/pro-ui'

<ProgressBar label="Upload progress" value={65} showValue />
<ProgressBar variant="success" value={100} />
<ProgressBar isIndeterminate label="Processing..." />`,
  },

  {
    name: 'Meter',
    importName: 'Meter',
    category: 'feedback',
    description: 'Gauge bar for measured quantities like storage usage. Auto-colors from success→warning→danger based on percentage.',
    useCases: ['storage meter', 'usage indicator', 'capacity gauge', 'disk usage', 'resource meter'],
    props: [
      { name: 'value', type: 'number', required: true, description: 'Current value' },
      { name: 'minValue', type: 'number', required: false, default: '0', description: 'Minimum value' },
      { name: 'maxValue', type: 'number', required: false, default: '100', description: 'Maximum value' },
      { name: 'label', type: 'string', required: false, description: 'Meter label' },
      { name: 'showValue', type: 'boolean', required: false, default: 'true', description: 'Show value text' },
      { name: 'variant', type: "'auto' | 'primary' | 'success' | 'warning' | 'danger'", required: false, default: "'auto'", description: 'Color variant. "auto" changes color based on percentage.' },
      { name: 'size', type: "'sm' | 'md'", required: false, default: "'md'", description: 'Track height' },
    ],
    example: `import { Meter } from '@dangbt/pro-ui'

<Meter label="Storage used" value={73} maxValue={100} />
<Meter label="CPU" value={90} variant="danger" />`,
  },

  // ─── DISPLAY / NAVIGATION: ADDITIONAL ────────────────────────────────────

  {
    name: 'Breadcrumbs',
    importName: 'Breadcrumbs',
    category: 'display',
    description: 'Navigation breadcrumb trail with chevron separators and accessible current-page marking.',
    useCases: ['breadcrumb navigation', 'page path', 'hierarchical navigation'],
    props: [
      { name: 'items', type: 'BreadcrumbItem[]', required: true, description: 'Breadcrumb items ({ id, label, href? })' },
    ],
    example: `import { Breadcrumbs } from '@dangbt/pro-ui'

<Breadcrumbs
  items={[
    { id: 'home', label: 'Home', href: '/' },
    { id: 'users', label: 'Users', href: '/users' },
    { id: 'current', label: 'John Doe' },
  ]}
/>`,
  },

  {
    name: 'NavigationTree',
    importName: 'NavigationTree',
    category: 'display',
    description: 'Data-driven hierarchical sidebar navigation built on React Aria NavigationTree — nested sections, expand/collapse, current-route highlighting via selectedRoute, and full keyboard navigation.',
    useCases: ['docs sidebar', 'hierarchical navigation', 'nested nav menu', 'side navigation'],
    props: [
      { name: 'items', type: '(NavigationTreeNode | NavigationTreeSectionDef)[]', required: true, description: 'Nodes and/or sections. NavigationTreeNode: { id, label, href?, icon?, children?, isDisabled? }. NavigationTreeSectionDef: { title, items }' },
      { name: 'aria-label', type: 'string', required: true, description: 'Accessible label for the navigation region' },
      { name: 'selectedRoute', type: 'string | null', required: false, description: 'The current route; the item whose href matches gets aria-current="page" and active styling' },
      { name: 'defaultExpandedKeys', type: 'Iterable<Key>', required: false, description: 'Initially expanded node ids (uncontrolled)' },
      { name: 'expandedKeys', type: 'Iterable<Key>', required: false, description: 'Expanded node ids (controlled)' },
      { name: 'onExpandedChange', type: '(keys: Set<Key>) => void', required: false, description: 'Called when nodes expand/collapse' },
    ],
    example: `import { NavigationTree } from '@dangbt/pro-ui'

<NavigationTree
  aria-label="Documentation"
  selectedRoute="/docs/install"
  defaultExpandedKeys={['guides']}
  items={[
    {
      title: 'Getting Started',
      items: [
        { id: 'intro', label: 'Introduction', href: '/docs/intro' },
        {
          id: 'guides', label: 'Guides',
          children: [
            { id: 'install', label: 'Installation', href: '/docs/install' },
            { id: 'config', label: 'Configuration', href: '/docs/config' },
          ],
        },
      ],
    },
  ]}
/>`,
  },

  {
    name: 'Disclosure',
    importName: 'Disclosure, Accordion',
    category: 'display',
    description: 'Collapsible panel with animated expand/collapse. Accordion groups multiple Disclosures with only one open at a time.',
    useCases: ['collapsible section', 'FAQ accordion', 'expandable panel', 'disclosure widget'],
    props: [
      { name: 'title', type: 'string', required: true, description: 'Panel header title (trigger text)' },
      { name: 'children', type: 'ReactNode', required: true, description: 'Panel body content' },
      { name: 'defaultExpanded', type: 'boolean', required: false, description: 'Open by default' },
      { name: 'isExpanded', type: 'boolean', required: false, description: 'Controlled expanded state' },
    ],
    notes: 'Accordion wraps multiple Disclosure components and ensures only one is open. It passes no extra props beyond children.',
    example: `import { Disclosure, Accordion } from '@dangbt/pro-ui'

// Standalone
<Disclosure title="What is pro-ui?" defaultExpanded>
  A React component library built on React Aria and Tailwind CSS.
</Disclosure>

// FAQ accordion
<Accordion>
  <Disclosure title="How do I install?">
    Run npm install @dangbt/pro-ui.
  </Disclosure>
  <Disclosure title="Does it support dark mode?">
    Yes, via ThemeProvider with system/light/dark modes.
  </Disclosure>
</Accordion>`,
  },

  {
    name: 'Link',
    importName: 'Link',
    category: 'display',
    description: 'Accessible anchor link with underline styling and color variants.',
    useCases: ['inline link', 'navigation link', 'external link', 'text link'],
    props: [
      { name: 'href', type: 'string', required: false, description: 'Link URL' },
      { name: 'variant', type: "'default' | 'muted' | 'danger'", required: false, default: "'default'", description: 'Link color' },
      { name: 'target', type: 'string', required: false, description: 'HTML target (_blank for new tab)' },
      { name: 'aria-current', type: "'page' | 'step' | 'location' | 'date' | 'time' | boolean | 'true' | 'false'", required: false, description: "Marks the link as the current item. 'page' and true render the active style (bolder text, no underline)." },
      { name: 'children', type: 'ReactNode', required: true, description: 'Link text or content' },
    ],
    example: `import { Link } from '@dangbt/pro-ui'

<Link href="/dashboard">Go to Dashboard</Link>
<Link href="https://example.com" target="_blank" variant="muted">External link</Link>
<Link variant="danger" onPress={handleDelete}>Delete account</Link>

// Active nav item via aria-current
<nav className="flex gap-4">
  {items.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      variant="muted"
      aria-current={pathname === item.href ? 'page' : undefined}
    >
      {item.label}
    </Link>
  ))}
</nav>`,
  },

  {
    name: 'Divider',
    importName: 'Divider',
    category: 'display',
    description: 'Horizontal or vertical separator line, optionally with a centered label.',
    useCases: ['section divider', 'horizontal rule', 'vertical separator', 'OR divider'],
    props: [
      { name: 'orientation', type: "'horizontal' | 'vertical'", required: false, default: "'horizontal'", description: 'Divider direction' },
      { name: 'label', type: 'string', required: false, description: 'Centered label text (horizontal only)' },
    ],
    example: `import { Divider } from '@dangbt/pro-ui'

<Divider />
<Divider label="OR" />
<div className="flex gap-4 h-8">
  <span>Left</span>
  <Divider orientation="vertical" />
  <span>Right</span>
</div>`,
  },

  {
    name: 'ListBox',
    importName: 'ListBox',
    category: 'display',
    description: 'Selectable list with optional sections, icons, descriptions, and single/multiple selection.',
    useCases: ['selectable list', 'option list', 'command list', 'grouped list'],
    props: [
      { name: 'items', type: '(ListBoxOption | ListBoxSection)[]', required: true, description: 'Flat list or sectioned list of options' },
      { name: 'selectionMode', type: "'none' | 'single' | 'multiple'", required: false, description: 'Selection behavior' },
      { name: 'selectedKeys', type: 'Selection', required: false, description: 'Controlled selected keys' },
      { name: 'onSelectionChange', type: '(keys: Selection) => void', required: false, description: 'Called when selection changes' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Item text size' },
    ],
    example: `import { ListBox } from '@dangbt/pro-ui'
import { User, Settings, LogOut } from 'lucide-react'

<ListBox
  selectionMode="single"
  items={[
    { id: 'profile', label: 'Profile', icon: <User size={14} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={14} /> },
    { id: 'logout', label: 'Log out', icon: <LogOut size={14} />, description: 'Sign out of your account' },
  ]}
  onSelectionChange={(keys) => handleSelect(keys)}
/>`,
  },

  {
    name: 'GridList',
    importName: 'GridList',
    category: 'display',
    description: 'Interactive grid list with optional checkbox selection, icons, and descriptions. Good for multi-select UIs.',
    useCases: ['multi-select list', 'checkbox list', 'selectable rows', 'permission list'],
    props: [
      { name: 'items', type: 'GridListOption[]', required: true, description: 'Items ({ id, label, description?, icon?, disabled? })' },
      { name: 'selectionMode', type: "'none' | 'single' | 'multiple'", required: false, description: 'Selection behavior' },
      { name: 'selectedKeys', type: 'Selection', required: false, description: 'Controlled selected keys' },
      { name: 'onSelectionChange', type: '(keys: Selection) => void', required: false, description: 'Called when selection changes' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", required: false, default: "'md'", description: 'Item text size' },
    ],
    example: `import { GridList } from '@dangbt/pro-ui'

<GridList
  selectionMode="multiple"
  items={[
    { id: 'email', label: 'Email notifications', description: 'Get notified via email' },
    { id: 'sms', label: 'SMS notifications', description: 'Get notified via SMS' },
    { id: 'push', label: 'Push notifications', description: 'Browser push alerts' },
  ]}
/>`,
  },

  {
    name: 'Tree',
    importName: 'Tree',
    category: 'display',
    description: 'Hierarchical tree view with expandable nodes, optional icons, and selection support.',
    useCases: ['file tree', 'folder structure', 'hierarchical menu', 'nested navigation', 'category tree'],
    props: [
      { name: 'items', type: 'TreeNode[]', required: true, description: 'Tree nodes ({ id, label, icon?, children?: TreeNode[] })' },
      { name: 'selectionMode', type: "'none' | 'single' | 'multiple'", required: false, description: 'Selection behavior' },
      { name: 'selectedKeys', type: 'Selection', required: false, description: 'Controlled selected keys' },
      { name: 'onSelectionChange', type: '(keys: Selection) => void', required: false, description: 'Called when selection changes' },
      { name: 'defaultExpandedKeys', type: 'Iterable<Key>', required: false, description: 'Keys of nodes expanded by default' },
    ],
    example: `import { Tree } from '@dangbt/pro-ui'
import { Folder, File } from 'lucide-react'

<Tree
  selectionMode="single"
  items={[
    {
      id: 'src',
      label: 'src',
      icon: <Folder size={14} />,
      children: [
        { id: 'components', label: 'components', icon: <Folder size={14} /> },
        { id: 'app', label: 'app.tsx', icon: <File size={14} /> },
      ],
    },
    { id: 'package', label: 'package.json', icon: <File size={14} /> },
  ]}
/>`,
  },

  {
    name: 'Toolbar',
    importName: 'Toolbar, ToolbarSeparator',
    category: 'display',
    description: 'Container for a row of action buttons or controls, with keyboard navigation between items.',
    useCases: ['action toolbar', 'editor toolbar', 'button row', 'formatting bar'],
    props: [
      { name: 'orientation', type: "'horizontal' | 'vertical'", required: false, default: "'horizontal'", description: 'Toolbar direction' },
      { name: 'children', type: 'ReactNode', required: true, description: 'Toolbar items (Buttons, ToggleButtons, etc.)' },
    ],
    notes: 'Use ToolbarSeparator to add a visual vertical divider between groups of buttons.',
    example: `import { Toolbar, ToolbarSeparator, Button, ToggleButton } from '@dangbt/pro-ui'
import { Bold, Italic, Underline, AlignLeft, AlignCenter } from 'lucide-react'

<Toolbar>
  <ToggleButton size="sm"><Bold size={14} /></ToggleButton>
  <ToggleButton size="sm"><Italic size={14} /></ToggleButton>
  <ToggleButton size="sm"><Underline size={14} /></ToggleButton>
  <ToolbarSeparator />
  <ToggleButton size="sm"><AlignLeft size={14} /></ToggleButton>
  <ToggleButton size="sm"><AlignCenter size={14} /></ToggleButton>
</Toolbar>`,
  },
]

export const CATEGORIES = {
  data: 'Data Display & Tables',
  form: 'Forms & Inputs',
  layout: 'Layout',
  overlay: 'Overlays & Modals',
  feedback: 'Feedback & Status',
  display: 'Display & Typography',
  theme: 'Theming',
} as const
