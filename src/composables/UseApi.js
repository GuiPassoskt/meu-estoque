import { supabase } from '@/services/supabase'
import useAuthUser from './UseAuthUser'
import { v4 as uuidv4 } from 'uuid'
import { useRoute } from 'vue-router'
import useBrand from '@/composables/UseBrand'
import { ref } from 'vue'
import { useQuasar } from 'quasar'

const brand = ref({
  primary: '',
  secondary: '',
  name: '',
  phone: '',
  paralax_url: ''
})

export default function useApi () {
  const { user } = useAuthUser()
  const route = useRoute()
  const { setBrand } = useBrand()
  const $q = useQuasar()

  const list = async (table) => {
    const { data, error } = await supabase
      .from(table)
      .select('*')
    if (error) throw error
    return data
  }

  const listPublic = async (table, userId, columnFilter = '', filter = '') => {
    let query = supabase
      .from(table)
      .select('*')
      .eq('user_id', userId)

    if (columnFilter) {
      query = query.eq(columnFilter, filter)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  }

  const fetchCount = async (table, userId) => {
    const { data, error, count } = await supabase
      .from(table)
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
    if (error) throw error
    return {
      data,
      count
    }
  }

  const getById = async (table, id) => {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .eq('id', id)
    if (error) throw error
    return data[0]
  }

  const post = async (table, form) => {
    const { data, error } = await supabase
      .from(table)
      .insert([
        {
          ...form,
          user_id: user.value.id
        }
      ])
      .select()
    if (error) throw error
    return data
  }

  const update = async (table, form) => {
    const { data, error } = await supabase
      .from(table)
      .update({ ...form })
      .match({ id: form.id })
      .select()
    if (error) throw error
    return data
  }

  const remove = async (table, id) => {
    const { data, error } = await supabase
      .from(table)
      .delete()
      .match({ id })
      .select()
    if (error) throw error
    return data
  }

  const uploadImg = async (file, storage) => {
    if (!user.value?.id) {
      throw new Error('Você precisa estar autenticado para enviar imagens.')
    }

    const fileName = `${user.value.id}/${uuidv4()}`
    const { error } = await supabase
      .storage
      .from(storage)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      })
    if (error) {
      if (error.message === 'Bucket not found') {
        throw new Error(`O bucket "${storage}" não existe no Supabase. Aplique a migração de Storage do projeto e tente novamente.`)
      }
      throw error
    }
    return getUrlPublic(fileName, storage)
  }

  const getUrlPublic = async (fileName, storage) => {
    const { data, error } = supabase
      .storage
      .from(storage)
      .getPublicUrl(fileName)
    if (error) throw error
    return data.publicUrl
  }

  const getBrand = async () => {
    const id = route.params.id || user?.value?.id
    if (id) {
      $q.loading.show({
        backgroundColor: 'dark'
      })
      try {
        const { data, error } = await supabase
          .from('config')
          .select('*')
          .eq('user_id', id)
        if (error) throw error
        if (data.length > 0) {
          brand.value = data[0]
          setBrand(brand.value.primary, brand.value.secondary)
        }
        return brand
      } finally {
        $q.loading.hide()
      }
    }
  }

  return {
    list,
    listPublic,
    fetchCount,
    getById,
    post,
    update,
    remove,
    uploadImg,
    getBrand,
    brand
  }
}
