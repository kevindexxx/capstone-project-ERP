const invoicesService = require('../services/invoices.service');
const parseId = require('../utils/parseId');
const { success } = require('../utils/response');

async function getInvoice(req, res) {
  const invoice = await invoicesService.getInvoice(parseId(req.params.id));
  return success(res, {
    message: 'Data invoice berhasil diambil.',
    data: invoice
  });
}

module.exports = {
  getInvoice
};
