'use client'

import { useEffect, useState } from 'react'

import { useRouter } from 'next/navigation'

import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import DashboardLayout from '../common/DashboardLayout'
import DashboardPeriod, { useDashboardPeriod } from '../common/DashboardPeriod'
import DashboardSection from '../common/DashboardSection'
import DashboardCard from '../common/DashboardCard'
import DashboardStatus from '../common/DashboardStatus'
import DashboardInfo from '../common/DashboardInfo'
import { dashboardColors, scoreColor } from '../common/dashboardTheme'
import { fetchSummaryExecutive } from '../../../slice'
import { useAppDispatch } from '@/redux-store/hook'

export default function ExecutiveDashboard() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const { period, handlePeriodChange, dateParams } = useDashboardPeriod()

  const [summaryData, setSummaryData] = useState<any>([])

  const getSummaryExecutive = async (request: { unwrap: () => Promise<any> }) => {
    const result = await request.unwrap()

    const { data } = result

    if (data) {
      setSummaryData(
        data.map((r: any) => {
          let icon = ''

          if (r.kode_pilar === 'KEPESANTRENAN') {
            icon = 'tabler-building-mosque'
          } else if (r.kode_pilar === 'PENDIDIKAN_FORMAL') {
            icon = 'tabler-school'
          } else if (r.kode_pilar === 'PENDIDIKAN_NON_FORMAL') {
            icon = 'tabler-book'
          } else if (r.kode_pilar === 'KERUMAHTANGGAAN') {
            icon = 'tabler-home'
          } else if (r.kode_pilar === 'KEUANGAN') {
            icon = 'tabler-wallet'
          }

          return [r.nama_pilar, r.score, icon, r.kode_pilar]
        })
      )
    }
  }

  useEffect(() => {
    const request = dispatch(fetchSummaryExecutive(dateParams))

    // Abaikan error karena request dibatalkan (ganti periode / unmount)
    getSummaryExecutive(request).catch(() => {})

    return () => request.abort()
  }, [dispatch, dateParams])

  const navigate = (kode: string) => {
    if (kode === 'KEPESANTRENAN') {
      router.push('/dashboards/khodimul/dashboard/pesantren')
    } else if (kode === 'PENDIDIKAN_FORMAL') {
      router.push('/dashboards/khodimul/dashboard/formal')
    } else if (kode === 'PENDIDIKAN_NON_FORMAL') {
      router.push('/dashboards/khodimul/dashboard/non-formal')
    } else if (kode === 'KERUMAHTANGGAAN') {
      router.push('/dashboards/khodimul/dashboard/kerumahtanggaan')
    } else if (kode === 'KEUANGAN') {
      router.push('/dashboards/khodimul/dashboard/keuangan')
    }
  }

  return (
    <DashboardLayout>
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-end' }}>
        <Box sx={{ width: { xs: '100%', sm: 260 } }}>
          <DashboardPeriod period={period} onChange={handlePeriodChange} />
        </Box>
      </Box>
      <DashboardSection title=''>
        <Grid container spacing={4} sx={{ p: 2 }}>
          {summaryData.map(([name, score, icon, kode]: any) => (
            <Grid
              key={String(name)}
              size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}
              sx={{ cursor: 'pointer' }}
              onClick={() => navigate(kode)}
            >
              <DashboardCard
                sx={{ p: 3, height: 140, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                  <Box
                    sx={{
                      width: 31,
                      height: 31,
                      color: scoreColor(Number(score)),
                      display: 'grid',
                      placeItems: 'center'
                    }}
                  >
                    <i className={String(icon)} style={{ fontSize: 24 }} />
                  </Box>
                  <Typography sx={{ fontSize: 9, fontWeight: 800 }}>{name}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography
                    sx={{
                      fontSize: 26,
                      fontWeight: 800,
                      color: scoreColor(Number(score)),
                      mt: 1
                    }}
                  >
                    {score}%
                  </Typography>
                  <DashboardStatus score={Number(score)} />
                </Box>
                <Box sx={{ mt: 1.25, height: 6, bgcolor: '#edf0f2', borderRadius: 99 }}>
                  <Box
                    sx={{
                      width: `${score}%`,
                      height: '100%',
                      bgcolor: scoreColor(Number(score)),
                      borderRadius: 99
                    }}
                  />
                </Box>
                <Typography sx={{ fontSize: 10, mt: 1.1, color: '#344054' }}>Score DB: {name}</Typography>
              </DashboardCard>
            </Grid>
          ))}
        </Grid>
      </DashboardSection>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 2 }}>
        <DashboardCard sx={{ p: 2, width: { xs: '100%', sm: 210 } }}>
          <Typography sx={{ fontSize: 12, fontWeight: 800, color: '#183c75', mb: 0.8 }}>KETERANGAN WARNA</Typography>
          {[
            ['Istimewa (100%)', dashboardColors.green],
            ['Baik Sekali (90% - 99,9%)', dashboardColors.green2],
            ['Baik (80% - 89,9%)', dashboardColors.green3],
            ['Cukup (70% - 79,9%)', dashboardColors.yellow],
            ['Kurang Baik (< 70%)', dashboardColors.red]
          ].map(x => (
            <Box key={x[0]} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Box sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: x[1] }} />
              <Typography sx={{ fontSize: 11 }}>{x[0]}</Typography>
            </Box>
          ))}
        </DashboardCard>
      </Box>

      <Box sx={{ p: 2 }}>
        <DashboardInfo>
          Performa indikator dihitung dari rata-rata indikator utama masing-masing pilar operasional.
        </DashboardInfo>
      </Box>
    </DashboardLayout>
  )
}
