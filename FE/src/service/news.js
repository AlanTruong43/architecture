import FetchTechNews from '@/common/api'

const NewsService = {
  async getAll(query = {}) {
    const params = new URLSearchParams()
    Object.keys(query).forEach(key => {
      if (query[key] !== undefined && query[key] !== null && query[key] !== '') {
        params.append(key, query[key])
      }
    })
    return await FetchTechNews(`api/news?${params.toString()}`)
  },

  async getTags() {
    return await FetchTechNews('api/news/tags')
  },

  async getById(id) {
    return await FetchTechNews(`api/news/${id}`)
  },

  async create(newsData) {
    return await FetchTechNews('api/news', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newsData)
    })
  },

  async update(id, newsData) {
    return await FetchTechNews(`api/news/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newsData)
    })
  },

  async delete(id) {
    return await FetchTechNews(`api/news/${id}`, { method: 'DELETE' })
  }
}

export default NewsService
