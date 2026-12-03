import { HouseIcon, TrophyIcon } from "@phosphor-icons/react";



export default [
  [
    {
      href: '/iam',
      label: 'Home',
      icon: (<HouseIcon className='text-2xl sm:text-lg' />),
      iconAtActive: (<HouseIcon weight='bold' className='text-2xl sm:text-lg' />),
      checkIsActive: (pathNames: string[]) => [undefined, ''].includes(pathNames[2]),
    },
  ],
  [
    {
      href: '/iam/pengguna',
      label: 'Pengguna',
      icon: (<TrophyIcon className='text-2xl sm:text-lg' />),
      iconAtActive: (<TrophyIcon weight='bold' className='text-2xl sm:text-lg' />),
      checkIsActive: (pathNames: string[]) => ['pengguna', 'jenis-pengguna'].includes(pathNames[2]),
    },
    {
      href: '/iam/jenis-pengguna',
      isHide: true,
    },
  ],
  // [
  //   {
  //     href: '/iam/kelompok-pengguna',
  //     label: 'Kelompok Pengguna',
  //     icon: (<TrophyIcon className='text-2xl sm:text-lg' />),
  //     iconAtActive: (<TrophyIcon weight='bold' className='text-2xl sm:text-lg' />),
  //     checkIsActive: (pathNames: string[]) => 'kelompok-pengguna' == pathNames[2],
  //   }
  // ],
  [
    {
      href: '/iam/hak-akses',
      label: 'Hak Akses',
      icon: (<TrophyIcon className='text-2xl sm:text-lg' />),
      iconAtActive: (<TrophyIcon weight='bold' className='text-2xl sm:text-lg' />),
      checkIsActive: (pathNames: string[]) => 'hak-akses' == pathNames[2],
    }
  ],
] as typeMenus