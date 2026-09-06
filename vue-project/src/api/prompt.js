// Prompt 相关 API
import request from './request'

/**
 * 获取所有 OCR 相关的 prompt 列表
 * @returns {Promise} 返回 prompt 列表
 */
export const getOcrPrompts = () => {
  return request({
    url: 'prompt/getOcrPrompts',
    method: 'GET'
  })
}

/**
 * 添加 prompt
 * @param {Object} prompt - prompt 实体对象
 * @returns {Promise} 操作结果
 */
export const addPrompt = (prompt) => {
  return request({
    url: 'prompt/addPrompt',
    method: 'POST',
    data: prompt,
    headers: {
      'Content-Type': 'application/json;charset=utf-8'
    }
  })
}

/**
 * 设置 prompt 的状态（0=禁用，1=启用）
 * @param {Number} promptId - prompt ID
 * @param {Number} status - 状态值（0 或 1）
 * @returns {Promise} 操作结果
 */
export const setPromptStatus = (promptId, status) => {
  return request({
    url: 'prompt/setStatus',
    method: 'POST',
    data: {
      promptId,
      status
    }
  })
}

