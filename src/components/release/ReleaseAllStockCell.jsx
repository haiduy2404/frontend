import { RiInboxUnarchiveLine, RiLoader4Line } from "react-icons/ri";
import "../../styles/ReleaseAllStock.css";

// Ô của cột "Tồn kho": nút "Xuất hết tồn" và số tồn của lần bấm gần nhất.
function ReleaseAllStockCell({ note, loading, disabled, onClick }) {
  return (
    <td className="release-all-stock-cell">
      <button
        type="button"
        className="release-all-stock-btn"
        // Ngoài luồng Tab/Enter nhập liệu, và không làm ô số lượng mất focus
        // (blur sẽ báo lỗi nếu user đang gõ dở phép tính).
        tabIndex={-1}
        onMouseDown={(event) => event.preventDefault()}
        onClick={onClick}
        disabled={disabled}
        title="Điền toàn bộ tồn hiện tại của kho vào ô số lượng, theo ĐVT của dòng"
      >
        {loading ? <RiLoader4Line className="spin" /> : <RiInboxUnarchiveLine />}
        Xuất hết tồn
      </button>

      {note && (
        <small className="release-all-stock-note">
          {note.text}
          {note.pending && <em>{note.pending}</em>}
        </small>
      )}
    </td>
  );
}

export default ReleaseAllStockCell;
